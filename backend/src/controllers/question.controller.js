import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import Question from "../models/Question.model.js";

import QuestionService from "../services/question.service.js";

// ==========================================
// CREATE QUESTION
// ==========================================

export const createQuestion = asyncHandler(async (req, res) => {
  const {
    questionType,
    exam,
    examYear,
    paperCode,
    questionNumber,
    subject,
    chapter,
    topic,
    questionText,
    options,
    correctAnswer,
    explanation,
    difficulty,
    marks,
    negativeMarks,
    isFreePractice,
  } = req.body;

  // ------------------------------------------
  // Required fields
  // ------------------------------------------

  if (
    !questionType ||
    !subject ||
    !chapter ||
    !questionText ||
    !options ||
    !correctAnswer
  ) {
    throw new ApiError(
      400,
      "Question type, subject, chapter, question, options and correct answer are required.",
    );
  }

  // ------------------------------------------
  // Validate Question Type
  // ------------------------------------------

  if (!["PYQ", "PRACTICE"].includes(questionType)) {
    throw new ApiError(400, "Question type must be PYQ or PRACTICE.");
  }

  // ------------------------------------------
  // Validate options
  // ------------------------------------------

  if (!Array.isArray(options) || options.length !== 4) {
    throw new ApiError(400, "Exactly 4 options are required.");
  }

  // ------------------------------------------
  // Validate option labels
  // ------------------------------------------

  const validLabels = ["A", "B", "C", "D"];

  const labels = options.map((option) => option.label);

  const validOptions = validLabels.every((label) => labels.includes(label));

  if (!validOptions) {
    throw new ApiError(400, "Options must contain A, B, C and D.");
  }

  // ------------------------------------------
  // PYQ specific validation
  // ------------------------------------------

  if (questionType === "PYQ") {
    const year = Number(examYear);
    const currentYear = new Date().getFullYear();

    if (
      !examYear ||
      !Number.isInteger(year) ||
      year < 2010 ||
      year > currentYear
    ) {
      throw new ApiError(
        400,
        `Please enter a valid PYQ exam year between 2010 and ${currentYear}.`,
      );
    }
  }
  const hasEmptyOption = options.some((option) => !option?.text?.trim());

  if (hasEmptyOption) {
    throw new ApiError(400, "All four option texts are required.");
  }
  // ------------------------------------------
  // Practice specific values
  // ------------------------------------------

  let practiceFreeStatus = false;

  if (questionType === "PRACTICE") {
    practiceFreeStatus = Boolean(isFreePractice);
  }

  // ------------------------------------------
  // Create Question
  // ------------------------------------------

  const question = await Question.create({
    questionType,

    exam: questionType === "PYQ" ? exam || "NEET" : "NEETVault",

    examYear: questionType === "PYQ" ? examYear : null,

    paperCode: questionType === "PYQ" ? paperCode || "" : "",

    questionNumber:
      questionType === "PYQ" &&
      questionNumber !== "" &&
      questionNumber !== null &&
      questionNumber !== undefined
        ? Number(questionNumber)
        : null,

    subject,

    chapter,

    topic: topic || "",

    questionText,

    options,

    correctAnswer,

    explanation: explanation || "",

    difficulty: difficulty || "Medium",

    marks: marks ?? 4,

    negativeMarks: negativeMarks ?? 1,

    isFreePractice: practiceFreeStatus,

    source: questionType === "PYQ" ? "NEET" : "NEETVault",

    isActive: true,

    createdBy: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, "Question created successfully.", question));
});

// ==========================================
// GET QUESTIONS
// ==========================================

export const getQuestions = asyncHandler(async (req, res) => {
  const { questionType, subject, chapter, examYear, difficulty, isActive } =
    req.query;

  const filter = {};

  if (questionType) {
    filter.questionType = questionType;
  }

  if (subject) {
    filter.subject = subject;
  }

  if (chapter) {
    filter.chapter = chapter;
  }

  if (examYear) {
    filter.examYear = Number(examYear);
  }

  if (difficulty) {
    filter.difficulty = difficulty;
  }

  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  const questions = await Question.find(filter)
    .sort({
      createdAt: -1,
    })
    .populate("createdBy", "fullName email role");

  return res
    .status(200)
    .json(new ApiResponse(200, "Questions fetched successfully.", questions));
});

// ==========================================
// GET SINGLE QUESTION
// ==========================================

export const getQuestionById = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);

  if (!question) {
    throw new ApiError(404, "Question not found.");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Question fetched successfully.", question));
});

// ==========================================
// UPDATE QUESTION
// ==========================================

export const updateQuestion = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    throw new ApiError(400, "Question ID is required.");
  }

  const {
    questionType,
    exam,
    examYear,
    paperCode,
    questionNumber,
    subject,
    chapter,
    topic,
    questionText,
    options,
    correctAnswer,
    explanation,
    difficulty,
    marks,
    negativeMarks,
    isFreePractice,
    practicePackEligible,
    practiceOrder,
  } = req.body;

  // ==========================================
  // FIND QUESTION
  // ==========================================

  const existingQuestion = await Question.findById(id);

  if (!existingQuestion) {
    throw new ApiError(404, "Question not found.");
  }

  // ==========================================
  // BASIC VALIDATION
  // ==========================================

  if (questionType && !["PYQ", "PRACTICE"].includes(questionType)) {
    throw new ApiError(400, "Question type must be either PYQ or PRACTICE.");
  }

  if (subject && !["Biology", "Physics", "Chemistry"].includes(subject)) {
    throw new ApiError(400, "Invalid subject.");
  }

  if (difficulty && !["Easy", "Medium", "Hard"].includes(difficulty)) {
    throw new ApiError(400, "Invalid difficulty.");
  }

  // ==========================================
  // OPTIONS VALIDATION
  // ==========================================

  if (options !== undefined) {
    if (!Array.isArray(options) || options.length !== 4) {
      throw new ApiError(400, "Exactly 4 options are required.");
    }

    const validLabels = ["A", "B", "C", "D"];

    const labels = options.map((option) => option?.label);

    const validLabelsProvided = validLabels.every((label) =>
      labels.includes(label),
    );

    if (!validLabelsProvided) {
      throw new ApiError(400, "Options must contain A, B, C and D.");
    }

    const hasEmptyOption = options.some((option) => !option?.text?.trim());

    if (hasEmptyOption) {
      throw new ApiError(400, "All four option texts are required.");
    }
  }

  // ==========================================
  // CORRECT ANSWER
  // ==========================================

  if (correctAnswer && !["A", "B", "C", "D"].includes(correctAnswer)) {
    throw new ApiError(400, "Invalid correct answer.");
  }

  // ==========================================
  // PYQ VALIDATION
  // ==========================================

  const finalQuestionType = questionType || existingQuestion.questionType;

  if (finalQuestionType === "PYQ") {
    const finalExamYear = examYear ?? existingQuestion.examYear;

    const year = Number(finalExamYear);
    const currentYear = new Date().getFullYear();

    if (
      !finalExamYear ||
      !Number.isInteger(year) ||
      year < 2010 ||
      year > currentYear
    ) {
      throw new ApiError(
        400,
        `Please enter a valid PYQ exam year between 2010 and ${currentYear}.`,
      );
    }
  }

  // ==========================================
  // BUILD UPDATE OBJECT
  // ==========================================

  const updateData = {};

  if (questionType !== undefined) updateData.questionType = questionType;

  if (exam !== undefined) updateData.exam = exam;

  if (examYear !== undefined)
    updateData.examYear = finalQuestionType === "PYQ" ? Number(examYear) : null;

  if (paperCode !== undefined) updateData.paperCode = paperCode;

  if (questionNumber !== undefined)
    updateData.questionNumber =
      questionNumber === "" || questionNumber === null
        ? null
        : Number(questionNumber);

  if (subject !== undefined) updateData.subject = subject;

  if (chapter !== undefined) updateData.chapter = chapter;

  if (topic !== undefined) updateData.topic = topic;

  if (questionText !== undefined) updateData.questionText = questionText;

  if (options !== undefined) updateData.options = options;

  if (correctAnswer !== undefined) updateData.correctAnswer = correctAnswer;

  if (explanation !== undefined) updateData.explanation = explanation;

  if (difficulty !== undefined) updateData.difficulty = difficulty;

  if (marks !== undefined) updateData.marks = Number(marks);

  if (negativeMarks !== undefined)
    updateData.negativeMarks = Number(negativeMarks);

  if (isFreePractice !== undefined)
    updateData.isFreePractice = Boolean(isFreePractice);

  if (practicePackEligible !== undefined)
    updateData.practicePackEligible = Boolean(practicePackEligible);

  if (practiceOrder !== undefined)
    updateData.practiceOrder = Number(practiceOrder);

  // ==========================================
  // UPDATE
  // ==========================================

  const updatedQuestion = await Question.findByIdAndUpdate(
    id,
    {
      $set: updateData,
    },
    {
      new: true,
      runValidators: true,
    },
  );

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Question updated successfully.", updatedQuestion),
    );
});

// ==========================================
// DEACTIVATE QUESTION
// ==========================================

export const deactivateQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndUpdate(
    req.params.id,
    {
      isActive: false,
    },
    {
      new: true,
    },
  );

  if (!question) {
    throw new ApiError(404, "Question not found.");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Question deactivated successfully.", question));
});

// ==========================================
// ACTIVATE QUESTION
// ==========================================

export const activateQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndUpdate(
    req.params.id,
    {
      isActive: true,
    },
    {
      new: true,
    },
  );

  if (!question) {
    throw new ApiError(404, "Question not found.");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Question activated successfully.", question));
});
// ==========================================
// GET PYQs
// ==========================================

export const getPYQs = asyncHandler(async (req, res) => {
  const { subject, year, chapter, page = 1, limit = 20 } = req.query;

  const filter = {
    questionType: "PYQ",
    isActive: true,
  };

  // Subject filter
  if (subject) {
    filter.subject = subject;
  }

  // Year filter
  if (year) {
    filter.examYear = Number(year);
  }

  // Chapter filter
  if (chapter) {
    filter.chapter = chapter;
  }

  const pageNumber = Math.max(Number(page) || 1, 1);

  const limitNumber = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const skip = (pageNumber - 1) * limitNumber;

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .select("-createdBy -__v")
      .sort({
        examYear: -1,
        subject: 1,
        _id: 1,
      })
      .skip(skip)
      .limit(limitNumber)
      .lean(),

    Question.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(200, "PYQs fetched successfully.", {
      questions,

      pagination: {
        total,

        page: pageNumber,

        limit: limitNumber,

        totalPages: Math.ceil(total / limitNumber),

        hasNextPage: pageNumber < Math.ceil(total / limitNumber),

        hasPreviousPage: pageNumber > 1,
      },

      filters: {
        subject: subject || null,

        year: year ? Number(year) : null,

        chapter: chapter || null,
      },
    }),
  );
});

// ==========================================
// GET PYQ SUBJECTS
// ==========================================

export const getPYQSubjects = asyncHandler(async (req, res) => {
  const subjects = await Question.distinct("subject", {
    questionType: "PYQ",
    isActive: true,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, "PYQ subjects fetched successfully.", subjects));
});

// ==========================================
// GET PYQ YEARS
// ==========================================

export const getPYQYears = asyncHandler(async (req, res) => {
  const years = await Question.distinct("examYear", {
    questionType: "PYQ",
    isActive: true,
    examYear: {
      $ne: null,
    },
  });

  years.sort((a, b) => b - a);

  return res
    .status(200)
    .json(new ApiResponse(200, "PYQ years fetched successfully.", years));
});

// ==========================================
// GET PYQ CHAPTERS
// ==========================================

export const getPYQChapters = asyncHandler(async (req, res) => {
  const { subject, year } = req.query;

  const filter = {
    questionType: "PYQ",
    isActive: true,
  };

  if (subject) {
    filter.subject = subject;
  }

  if (year) {
    filter.examYear = Number(year);
  }

  const chapters = await Question.distinct("chapter", filter);

  chapters.sort((a, b) => a.localeCompare(b));

  return res
    .status(200)
    .json(new ApiResponse(200, "PYQ chapters fetched successfully.", chapters));
});

// ==========================================
// GET FULL PYQ PAPER
// ==========================================

export const getPYQFullPaper = asyncHandler(async (req, res) => {
  const { year } = req.params;

  if (!year) {
    throw new ApiError(400, "Exam year is required.");
  }

  const examYear = Number(year);

  if (!Number.isInteger(examYear)) {
    throw new ApiError(400, "Invalid exam year.");
  }

  const questions = await Question.find({
    questionType: "PYQ",
    examYear,
    isActive: true,
  })
    .select("-createdBy -__v")
    .sort({
      questionNumber: 1,
    })
    .lean();

  if (!questions.length) {
    throw new ApiError(404, `No PYQs found for NEET ${examYear}.`);
  }

  const subjectCounts = questions.reduce((result, question) => {
    result[question.subject] = (result[question.subject] || 0) + 1;

    return result;
  }, {});

  return res.status(200).json(
    new ApiResponse(200, "Full PYQ paper fetched successfully.", {
      exam: "NEET",

      year: examYear,

      totalQuestions: questions.length,

      subjectCounts,

      questions,
    }),
  );
});

// ==========================================
// GET PRACTICE CHAPTERS
// ==========================================

export const getPracticeChapters = asyncHandler(async (req, res) => {
  const { subject } = req.query;

  if (!subject) {
    throw new ApiError(400, "Subject is required.");
  }

  const allowedSubjects = ["Biology", "Physics", "Chemistry"];

  if (!allowedSubjects.includes(subject)) {
    throw new ApiError(400, "Invalid subject.");
  }

  const chapters = await Question.distinct("chapter", {
    questionType: "PRACTICE",
    subject,
    isActive: true,
  });

  chapters.sort((a, b) => a.localeCompare(b));

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Practice chapters fetched successfully.", chapters),
    );
});

// ==========================================
// PRACTICE QUESTIONS
// ==========================================

export const getPracticeQuestions = asyncHandler(async (req, res) => {
  const { subject, chapter, limit } = req.query;

  const result = await QuestionService.getPracticeQuestions({
    studentId: req.user._id,
    subject,
    chapter,
    limit,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Practice questions fetched successfully.", result),
    );
});
export const getPYQFullPaperStructure = asyncHandler(async (req, res) => {
  const papers = await QuestionService.getPYQFullPaperStructure();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "PYQ full paper structure fetched successfully.",
        papers,
      ),
    );
});
