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

      filter.$or = [{ name: regex }, { chapter: regex }, { subject: regex }];
    }

    const packs = await PracticePack.find(filter)
      .populate("createdBy", "fullName email")
      .sort({
        isFeatured: -1,
        createdAt: -1,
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
      chapter,
      originalPrice,
      sellingPrice,
      validityDays,
      questionLimit,
      isFeatured,
      isActive,
    } = req.body;

    // --------------------------------------------------
    // Required fields
    // --------------------------------------------------

    if (
      !name?.trim() ||
      !subject ||
      !chapter?.trim() ||
      originalPrice === undefined ||
      sellingPrice === undefined
    ) {
      throw new ApiError(
        400,
        "Name, subject, chapter, original price and selling price are required.",
      );
    }

    // --------------------------------------------------
    // Validate prices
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
    // Validate validity
    // --------------------------------------------------

    const safeValidity = Number(validityDays) || 30;
    const safeQuestionLimit = Number(questionLimit) || 100;

    if (safeValidity < 1) {
      throw new ApiError(400, "Validity must be at least 1 day.");
    }

    if (safeQuestionLimit < 1) {
      throw new ApiError(400, "Question limit must be at least 1.");
    }

    // --------------------------------------------------
    // Create
    // --------------------------------------------------

    const pack = await PracticePack.create({
      name: name.trim(),

      description: description?.trim() || "",

      subject,

      chapter: chapter.trim(),

      originalPrice: original,

      sellingPrice: selling,

      validityDays: safeValidity,

      questionLimit: safeQuestionLimit,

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
      "chapter",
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
    // Validate prices after update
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

    if (Number(pack.validityDays) < 1) {
      throw new ApiError(400, "Validity must be at least 1 day.");
    }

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
