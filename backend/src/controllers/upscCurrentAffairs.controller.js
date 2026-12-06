import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import CurrentAffairs from "../models/CurrentAffairs.model.js";

export const getCurrentAffairs = asyncHandler(async (req, res) => {
  const { category, month, year } = req.query;
  const filter = { isActive: true };

  if (category && category !== "ALL") filter.category = category;
  if (month) filter.month = month;
  if (year) filter.year = year;

  const articles = await CurrentAffairs.find(filter).sort({ publicationDate: -1 });
  return res.status(200).json(new ApiResponse(200, "Current affairs retrieved", articles));
});

export const addCurrentAffairs = asyncHandler(async (req, res) => {
  const article = await CurrentAffairs.create(req.body);
  return res.status(201).json(new ApiResponse(201, "Article added", article));
});
