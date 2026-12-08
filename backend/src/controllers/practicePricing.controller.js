import PracticePack from "../models/PracticePack.js";
import ApiError from "../utils/ApiError.js";

// ======================================================
// GET ALL PRACTICE PACKS
// ======================================================

export const getPracticePacks = async (req, res, next) => {
  try {
    const { subject, isActive, search } = req.query;

    const filter = {};

    // Subject filter
    if (subject && subject !== "ALL") {
      filter.subject = subject;
    }

    // Status filter
    if (isActive && isActive !== "ALL") {
      filter.isActive = isActive === "true";
    }

    // Search
    if (search?.trim()) {
      const regex = new RegExp(search.trim(), "i");

      filter.$or = [{ name: regex }, { subject: regex }];
    }

    const packs = await PracticePack.find(filter)
      .populate("createdBy", "fullName email")
      .sort({
        subject: 1,
        packNumber: 1,
      });

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Practice packs fetched successfully.",
      data: packs,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================================
// GET SINGLE PRACTICE PACK
// ======================================================

export const getPracticePackById = async (req, res, next) => {
  try {
    const pack = await PracticePack.findById(req.params.id);

    if (!pack) {
      throw new ApiError(404, "Practice pack not found.");
    }

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Practice pack fetched successfully.",
      data: pack,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================================
// CREATE PRACTICE PACK
// ======================================================

export const createPracticePack = async (req, res, next) => {
  try {
    const {
      name,
      description,
      subject,
      packNumber,
      startQuestion,
      endQuestion,
      originalPrice,
      sellingPrice,
      validityDays,
      questionLimit,
      isFeatured,
      isActive,
    } = req.body;

    // --------------------------------------------------
    // REQUIRED FIELDS
    // --------------------------------------------------

    if (
      !name?.trim() ||
      !subject ||
      packNumber === undefined ||
      startQuestion === undefined ||
      endQuestion === undefined ||
      originalPrice === undefined ||
      sellingPrice === undefined
    ) {
      throw new ApiError(
        400,
        "Name, subject, pack number, question range, original price and selling price are required.",
      );
    }

    // --------------------------------------------------
    // VALIDATE SUBJECT
    // --------------------------------------------------

    const allowedSubjects = ["Biology", "Physics", "Chemistry", "Mathematics"];

    if (!allowedSubjects.includes(subject)) {
      throw new ApiError(400, "Invalid subject.");
    }

    // --------------------------------------------------
    // VALIDATE PACK NUMBER
    // --------------------------------------------------

    const safePackNumber = Number(packNumber);

    if (!Number.isInteger(safePackNumber) || safePackNumber < 1) {
      throw new ApiError(
        400,
        "Pack number must be a valid number greater than 0.",
      );
    }

    // --------------------------------------------------
    // VALIDATE QUESTION RANGE
    // --------------------------------------------------

    const safeStartQuestion = Number(startQuestion);

    const safeEndQuestion = Number(endQuestion);

    if (
      !Number.isInteger(safeStartQuestion) ||
      !Number.isInteger(safeEndQuestion)
    ) {
      throw new ApiError(
        400,
        "Start question and end question must be valid numbers.",
      );
    }

    if (safeStartQuestion < 26 || safeEndQuestion < safeStartQuestion) {
      throw new ApiError(400, "Invalid question range.");
    }

    // --------------------------------------------------
    // VALIDATE PRICES
    // --------------------------------------------------

    const original = Number(originalPrice);
    const selling = Number(sellingPrice);

    if (!Number.isFinite(original) || !Number.isFinite(selling)) {
      throw new ApiError(
        400,
        "Original price and selling price must be valid numbers.",
      );
    }

    if (original < 0 || selling < 0) {
      throw new ApiError(400, "Price cannot be negative.");
    }

    if (selling > original) {
      throw new ApiError(
        400,
        "Selling price cannot be greater than original price.",
      );
    }

    // --------------------------------------------------
    // VALIDATE VALIDITY
    // --------------------------------------------------

    const safeValidity = Number(validityDays) || 30;

    const safeQuestionLimit =
      Number(questionLimit) || safeEndQuestion - safeStartQuestion + 1;

    if (safeValidity < 1) {
      throw new ApiError(400, "Validity must be at least 1 day.");
    }

    if (safeQuestionLimit < 1) {
      throw new ApiError(400, "Question limit must be at least 1.");
    }

    // --------------------------------------------------
    // CHECK DUPLICATE PACK
    // --------------------------------------------------

    const existingPack = await PracticePack.findOne({
      subject,
      packNumber: safePackNumber,
    });

    if (existingPack) {
      throw new ApiError(
        409,
        `${subject} Pack ${safePackNumber} already exists.`,
      );
    }

    // --------------------------------------------------
    // CREATE PACK
    // --------------------------------------------------

    const pack = await PracticePack.create({
      name: name.trim(),

      description: description?.trim() || "",

      subject,

      packNumber: safePackNumber,

      startQuestion: safeStartQuestion,

      endQuestion: safeEndQuestion,

      questionLimit: safeQuestionLimit,

      originalPrice: original,

      sellingPrice: selling,

      validityDays: safeValidity,

      isFeatured: Boolean(isFeatured),

      isActive: isActive === undefined ? true : Boolean(isActive),

      createdBy: req.user?._id || null,
    });

    return res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Practice pack created successfully.",
      data: pack,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================================
// UPDATE PRACTICE PACK
// ======================================================

export const updatePracticePack = async (req, res, next) => {
  try {
    const pack = await PracticePack.findById(req.params.id);

    if (!pack) {
      throw new ApiError(404, "Practice pack not found.");
    }

    const allowedFields = [
      "name",
      "description",
      "subject",
      "packNumber",
      "startQuestion",
      "endQuestion",
      "originalPrice",
      "sellingPrice",
      "validityDays",
      "questionLimit",
      "isFeatured",
      "isActive",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        pack[field] = req.body[field];
      }
    });

    // --------------------------------------------------
    // VALIDATE SUBJECT
    // --------------------------------------------------

    const allowedSubjects = ["Biology", "Physics", "Chemistry", "Mathematics"];

    if (!allowedSubjects.includes(pack.subject)) {
      throw new ApiError(400, "Invalid subject.");
    }

    // --------------------------------------------------
    // VALIDATE PACK NUMBER
    // --------------------------------------------------

    if (
      !Number.isInteger(Number(pack.packNumber)) ||
      Number(pack.packNumber) < 1
    ) {
      throw new ApiError(400, "Pack number must be valid.");
    }

    // --------------------------------------------------
    // VALIDATE QUESTION RANGE
    // --------------------------------------------------

    if (
      Number(pack.startQuestion) < 26 ||
      Number(pack.endQuestion) < Number(pack.startQuestion)
    ) {
      throw new ApiError(400, "Invalid question range.");
    }

    // --------------------------------------------------
    // VALIDATE PRICES
    // --------------------------------------------------

    const original = Number(pack.originalPrice);

    const selling = Number(pack.sellingPrice);

    if (!Number.isFinite(original) || !Number.isFinite(selling)) {
      throw new ApiError(400, "Price must be a valid number.");
    }

    if (original < 0 || selling < 0) {
      throw new ApiError(400, "Price cannot be negative.");
    }

    if (selling > original) {
      throw new ApiError(
        400,
        "Selling price cannot be greater than original price.",
      );
    }

    // --------------------------------------------------
    // VALIDATE VALIDITY
    // --------------------------------------------------

    if (Number(pack.validityDays) < 1) {
      throw new ApiError(400, "Validity must be at least 1 day.");
    }

    // --------------------------------------------------
    // VALIDATE QUESTION LIMIT
    // --------------------------------------------------

    if (Number(pack.questionLimit) < 1) {
      throw new ApiError(400, "Question limit must be at least 1.");
    }

    await pack.save();

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Practice pack updated successfully.",
      data: pack,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================================
// ACTIVATE
// ======================================================

export const activatePracticePack = async (req, res, next) => {
  try {
    const pack = await PracticePack.findByIdAndUpdate(
      req.params.id,
      {
        isActive: true,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!pack) {
      throw new ApiError(404, "Practice pack not found.");
    }

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Practice pack activated successfully.",
      data: pack,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================================
// DEACTIVATE
// ======================================================

export const deactivatePracticePack = async (req, res, next) => {
  try {
    const pack = await PracticePack.findByIdAndUpdate(
      req.params.id,
      {
        isActive: false,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!pack) {
      throw new ApiError(404, "Practice pack not found.");
    }

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Practice pack deactivated successfully.",
      data: pack,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================================
// DELETE
// ======================================================

export const deletePracticePack = async (req, res, next) => {
  try {
    const pack = await PracticePack.findByIdAndDelete(req.params.id);

    if (!pack) {
      throw new ApiError(404, "Practice pack not found.");
    }

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Practice pack deleted successfully.",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};
