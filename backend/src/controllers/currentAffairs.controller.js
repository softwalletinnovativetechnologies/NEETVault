import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import CurrentAffairs from "../models/CurrentAffairs.model.js";

// Get current affairs with filters (category, date, gsPaper, isEditorial, monthYear, search, page, limit)
export const getCurrentAffairs = asyncHandler(async (req, res) => {
  const {
    category,
    date,
    gsPaper,
    isEditorial,
    monthYear,
    search,
    page = 1,
    limit = 20,
  } = req.query;

  const filter = {};

  if (category && category !== "All") {
    filter.category = category;
  }

  if (date) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    filter.date = { $gte: startDate, $lte: endDate };
  }

  if (gsPaper && gsPaper !== "All") {
    filter.relevantGsPaper = gsPaper;
  }

  if (isEditorial !== undefined && isEditorial !== "") {
    filter.isEditorial = isEditorial === "true" || isEditorial === true;
  }

  if (monthYear) {
    filter.monthYear = monthYear;
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { summary: { $regex: search, $options: "i" } },
      { keywords: { $in: [new RegExp(search, "i")] } },
    ];
  }

  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 20;
  const skip = (pageNum - 1) * limitNum;

  const [articles, total] = await Promise.all([
    CurrentAffairs.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    CurrentAffairs.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(200, "Current affairs fetched successfully.", {
      articles,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    })
  );
});

// Get single article by slug or ID
export const getCurrentAffairsByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;

  let article = null;
  if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
    article = await CurrentAffairs.findById(idOrSlug);
  }

  if (!article) {
    article = await CurrentAffairs.findOne({ slug: idOrSlug });
  }

  if (!article) {
    throw new ApiError(404, "Current affairs article not found.");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Article fetched successfully.", article));
});

// Get monthly archives list (grouped by monthYear)
export const getMonthlyArchives = asyncHandler(async (req, res) => {
  const archives = await CurrentAffairs.aggregate([
    { $match: { isActive: true, monthYear: { $exists: true, $ne: null } } },
    {
      $group: {
        _id: "$monthYear",
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: -1 } },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, "Monthly archives fetched successfully.", archives));
});

// Get categories list with counts
export const getCategories = asyncHandler(async (req, res) => {
  const categories = [
    "National Affairs",
    "International Affairs",
    "Indian Polity and Governance",
    "Economy",
    "Environment and Ecology",
    "Science and Technology",
    "International Relations",
    "Government Schemes",
    "Reports and Indices",
    "Supreme Court Judgments",
    "Social Issues",
    "Agriculture",
    "Internal Security",
    "Defence",
    "Important Appointments",
    "Awards and Honours",
    "Editorial Analysis"
  ];

  const counts = await CurrentAffairs.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);

  const countMap = counts.reduce((acc, curr) => {
    acc[curr._id] = curr.count;
    return acc;
  }, {});

  const result = categories.map((cat) => ({
    category: cat,
    count: countMap[cat] || 0,
  }));

  return res
    .status(200)
    .json(new ApiResponse(200, "Categories fetched successfully.", result));
});

// Create current affairs article (Admin)
export const createCurrentAffairs = asyncHandler(async (req, res) => {
  const {
    title,
    slug,
    date,
    category,
    summary,
    detailedExplanation,
    upscRelevance,
    prelimsFacts,
    mainsAnalysis,
    relevantGsPaper,
    keywords,
    sourceName,
    sourceUrl,
    isEditorial,
    editorialDetails,
  } = req.body;

  if (!title || !summary || !detailedExplanation || !category || !sourceUrl) {
    throw new ApiError(400, "Title, summary, detailedExplanation, category, and sourceUrl are required.");
  }

  const generatedSlug =
    slug ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const articleDate = date ? new Date(date) : new Date();
  const year = articleDate.getFullYear();
  const month = String(articleDate.getMonth() + 1).padStart(2, "0");
  const monthYear = `${year}-${month}`;

  const ca = await CurrentAffairs.create({
    title,
    slug: generatedSlug,
    date: articleDate,
    category,
    summary,
    detailedExplanation,
    upscRelevance: upscRelevance || "",
    prelimsFacts: prelimsFacts || [],
    mainsAnalysis: mainsAnalysis || "",
    relevantGsPaper: relevantGsPaper || "GS Paper II",
    keywords: keywords || [],
    sourceName: sourceName || "PIB / The Hindu",
    sourceUrl,
    isEditorial: isEditorial || false,
    editorialDetails: editorialDetails || {},
    monthYear,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, "Current affairs article created successfully.", ca));
});
