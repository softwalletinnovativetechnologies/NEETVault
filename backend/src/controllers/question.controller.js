import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import Question from "../models/Question.model.js";
import StudentProfile from "../models/StudentProfile.model.js";

import QuestionService from "../services/question.service.js";
import { resolveExamIdAndCode } from "../utils/examResolver.js";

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
  // Resolve Exam & Code Safely
  // ------------------------------------------

  const rawExam = exam || (questionType === "PYQ" ? "NEET" : "NEETVault");
  const { examId, examCode } = await resolveExamIdAndCode(rawExam);

  const isUPSC = examCode === "UPSC_CSE";
  const isMains = isUPSC && paperCode && paperCode.includes("MAINS");

  // ------------------------------------------
  // Required fields
  // ------------------------------------------

  if (
    !questionType ||
    !subject ||
    !chapter ||
    !questionText ||
    (!isMains && (!options || !correctAnswer))
  ) {
    throw new ApiError(
      400,
      "Question type, subject, chapter, question, and (for non-Mains) options and correct answer are required.",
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

  if (!isMains) {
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
    const hasEmptyOption = options.some((option) => !option?.text?.trim());

    if (hasEmptyOption) {
      throw new ApiError(400, "All four option texts are required.");
    }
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

    exam: examId,

    examCode: examCode,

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

    options: isMains ? [] : options,

    correctAnswer: isMains ? "" : correctAnswer,

    explanation: explanation || "",

    difficulty: difficulty || "Medium",

    marks: marks ?? 4,

    negativeMarks: negativeMarks ?? 1,

    isFreePractice: practiceFreeStatus,

    source: questionType === "PYQ" ? "NEET" : "NEETVault",

    isActive: true,
    isPublished: false,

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
  const { questionType, subject, chapter, examYear, difficulty, isActive, exam, examCode } =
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

  // Enforce strict exam filtering if exam or examCode query param is provided
  if (exam) {
    if (mongoose.Types.ObjectId.isValid(exam)) {
      filter.exam = exam;
    }
  }

  if (examCode) {
    filter.examCode = examCode;
  }

  // Exclude dummy questions
  const dummyTexts = ["ssss", "asasas", "ssdss", "q8", "q9", "q10"];
  const dummyRegex = /^q\d+$/i;

  // Students can only see published questions
  if (req.user && req.user.role !== "admin") {
    filter.isPublished = true;
    filter.isActive = true;
    if (req.user.activeExam && !filter.exam) {
      filter.exam = req.user.activeExam;
    }
  }

  // Fetch raw questions to deduplicate by normalized text
  const rawQuestions = await Question.find(filter)
    .sort({
      createdAt: -1,
    })
    .populate("createdBy", "fullName email role")
    .lean();

  const seenTexts = new Set();
  const questions = [];

  for (const q of rawQuestions) {
    const textLower = (q.questionText || "").trim().toLowerCase().replace(/\s+/g, " ");
    if (dummyTexts.includes(textLower) || dummyRegex.test(textLower)) {
      continue;
    }
    if (seenTexts.has(textLower)) {
      continue; // Duplicate question text removal
    }
    seenTexts.add(textLower);
    questions.push(q);
  }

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

  if (exam !== undefined || questionType !== undefined) {
    const targetExam = exam !== undefined ? exam : existingQuestion.exam;
    const targetType = questionType !== undefined ? questionType : existingQuestion.questionType;
    const { examId, examCode } = await resolveExamIdAndCode(targetExam);

    console.log("=== DIAGNOSTIC LOG (UPDATE QUESTION) ===");
    console.log("Incoming exam value:", targetExam);
    console.log("Resolved Exam _id:", examId);
    console.log("Resolved exam code:", examCode);
    console.log("Type of value assigned to exam:", typeof examId, examId?.constructor?.name);
    console.log("==========================================");

    updateData.exam = examId;
    updateData.examCode = examCode;
  }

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

// ==========================================
// GET PYQs
// ==========================================

export const getPYQs = asyncHandler(async (req, res) => {
  const {
    subject,
    year,
    chapter,
    difficulty,
    isActive,
    search,
    page = 1,
    limit = 25,
  } = req.query;

  // ==========================================
  // BASE FILTER
  // ==========================================

  const filter = {
    questionType: "PYQ",
  };

  // Students can only see published questions
  if (req.user.role !== "admin") {
    filter.isPublished = true;
    filter.isActive = true;
  }

  // ==========================================
  // EXAM ISOLATION & CONTAMINATION BLOCKER (PROMPT 20/49)
  // ==========================================
  let examCode = req.query.examCode || req.user.activeExamCode || (req.user.activeExam && typeof req.user.activeExam === 'object' ? req.user.activeExam.code : null);
  let examId = req.query.exam || req.user.activeExam;

  if ((!examCode || !examId) && req.user && req.user.role !== "admin") {
    const studentProfile = await StudentProfile.findOne({ user: req.user._id }).populate("activeExam");
    if (studentProfile?.activeExam) {
      if (!req.query.examCode) {
        examCode = studentProfile.activeExam.code;
      }
      if (!req.query.exam) {
        examId = studentProfile.activeExam._id;
      }
    }
  }

  if (req.query.examCode && req.query.examCode !== "ALL") {
    const resolved = await resolveExamIdAndCode(req.query.examCode);
    examCode = resolved.examCode;
    examId = resolved.examId;
  } else if (req.query.exam) {
    const resolved = await resolveExamIdAndCode(req.query.exam);
    examCode = resolved.examCode;
    examId = resolved.examId;
  } else if (!examCode && !examId && req.user && req.user.role !== "admin") {
    const resolved = await resolveExamIdAndCode("NEET_UG");
    examCode = resolved.examCode;
    examId = resolved.examId;
  }

  let resolvedExamCode = examCode;

  // Diagnostic logging for authenticated user context and resolved exam
  console.log("=== DIAGNOSTIC LOG (GET PYQS) ===");
  console.log("Authenticated user ID:", req.user?._id);
  console.log("req.user.activeExamCode:", req.user?.activeExamCode);
  console.log("req.user.activeExam:", req.user?.activeExam);
  console.log("Request query exam/examCode:", req.query?.exam, req.query?.examCode);
  console.log("Resolved examCode:", resolvedExamCode);
  console.log("Resolved examId:", examId);
  console.log("==================================");

  if (req.user.role !== "admin") {
    // Exclude contaminated question text patterns, generated mock placeholders, and generic option templates (allowing mathematical expression for JEE Mathematics)
    filter.$and = filter.$and || [];
    if (resolvedExamCode === "JEE_ADVANCED") {
      filter.$and.push(
        { questionText: { $exists: true, $nin: ["", null] } },
        { questionText: { $not: /UPSC|reaction sequence|physical scenario|Mock Question/i } },
        { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
        { questionText: { $regex: /^.{5,}$/ } },
        { source: { $not: /UPSC/i } }
      );
    } else if (resolvedExamCode !== "UPSC_CSE") {
      filter.$and.push(
        { questionText: { $exists: true, $nin: ["", null] } },
        { questionText: { $not: /JEE Advanced|UPSC|reaction sequence|physical scenario|Mock Question/i } },
        { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
        { questionText: { $regex: /^.{5,}$/ } },
        { source: { $not: /JEE Advanced|UPSC/i } }
      );
    } else {
      filter.$and.push(
        { questionText: { $exists: true, $nin: ["", null] } },
        { questionText: { $not: /JEE Advanced|reaction sequence|physical scenario|Mock Question/i } },
        { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
        { questionText: { $regex: /^.{5,}$/ } },
        { source: { $not: /JEE Advanced/i } }
      );
    }
  }

  if (req.user.role !== "admin") {
    if (examId) {
      // Handle both ObjectId and populated exam object or string id safely
      const rawExamId = typeof examId === 'object' && examId._id ? examId._id : examId;
      filter.exam = rawExamId;
    }
    if (resolvedExamCode) {
      filter.examCode = resolvedExamCode;
    }
  } else {
    // If admin passes explicit exam or examCode in query
    if (req.query.exam) {
      filter.exam = req.query.exam;
    }
    if (req.query.examCode && req.query.examCode !== "ALL") {
      filter.examCode = req.query.examCode;
    }
  }

  // ==========================================
  // SUBJECT
  // ==========================================

  if (subject && subject !== "ALL") {
    filter.subject = subject;
  } else if (req.user.role !== "admin") {
    if (examCode === "JEE_MAIN" || examCode === "JEE_ADVANCED") {
      filter.subject = { $in: ["Physics", "Chemistry", "Mathematics"] };
    } else if (examCode === "NEET_UG") {
      filter.subject = { $in: ["Biology", "Physics", "Chemistry"] };
    } else {
      filter.subject = { $in: ["Biology", "Physics", "Chemistry", "Mathematics", "General Studies Paper I", "General Studies Paper II", "General Studies Paper III", "General Studies Paper IV", "History", "Geography", "Polity", "Economy", "Environment"] };
    }
  }

  // ==========================================
  // YEAR
  // ==========================================

  if (year && year !== "ALL" && Number.isInteger(Number(year))) {
    filter.examYear = Number(year);
  }

  // ==========================================
  // CHAPTER
  // ==========================================

  if (chapter && chapter !== "ALL") {
    filter.chapter = chapter;
  }

  // ==========================================
  // DIFFICULTY
  // ==========================================

  if (difficulty && difficulty !== "ALL") {
    filter.difficulty = difficulty;
  }

  // ==========================================
  // STATUS
  // ==========================================

  if (isActive !== undefined && isActive !== "ALL") {
    filter.isActive = isActive === "true";
  } else {
    // Default: show active PYQs
    filter.isActive = true;
  }

  // ==========================================
  // SEARCH
  // ==========================================

  if (search?.trim()) {
    const regex = new RegExp(search.trim(), "i");

    filter.$or = [
      {
        questionText: regex,
      },
      {
        chapter: regex,
      },
      {
        topic: regex,
      },
      {
        paperCode: regex,
      },
      {
        exam: regex,
      },
    ];
  }

  // ==========================================
  // PAGINATION
  // ==========================================

  const pageNumber = Math.max(Number(page) || 1, 1);

  const limitNumber = Math.min(Math.max(Number(limit) || 25, 1), 200);

  const skip = (pageNumber - 1) * limitNumber;

  // ==========================================
  // FETCH
  // ==========================================

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .select("-createdBy -__v")
      .sort({
        examYear: -1,
        questionNumber: 1,
        _id: 1,
      })
      .skip(skip)
      .limit(limitNumber)
      .lean(),

    Question.countDocuments(filter),
  ]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages = Math.ceil(total / limitNumber);

  return res.status(200).json(
    new ApiResponse(200, "PYQs fetched successfully.", {
      questions,

      pagination: {
        total,

        page: pageNumber,

        limit: limitNumber,

        totalPages,

        hasNextPage: pageNumber < totalPages,

        hasPreviousPage: pageNumber > 1,
      },

      filters: {
        subject: subject && subject !== "ALL" ? subject : null,

        year: year && year !== "ALL" ? Number(year) : null,

        chapter: chapter && chapter !== "ALL" ? chapter : null,

        difficulty: difficulty && difficulty !== "ALL" ? difficulty : null,

        isActive:
          isActive !== undefined && isActive !== "ALL"
            ? isActive === "true"
            : true,

        search: search?.trim() || null,
      },
    }),
  );
});
// ==========================================
// GET PYQ SUBJECTS
// ==========================================

export const getPYQSubjects = asyncHandler(async (req, res) => {
  let examCode = req.query.examCode || req.user.activeExamCode || (req.user.activeExam && typeof req.user.activeExam === 'object' ? req.user.activeExam.code : null);
  let examId = req.query.exam || req.user.activeExam;

  if ((!examCode || !examId) && req.user && req.user.role !== "admin") {
    const studentProfile = await StudentProfile.findOne({ user: req.user._id }).populate("activeExam");
    if (studentProfile?.activeExam) {
      if (!req.query.examCode) {
        examCode = studentProfile.activeExam.code;
      }
      if (!req.query.exam) {
        examId = studentProfile.activeExam._id;
      }
    }
  }

  if (req.query.examCode && req.query.examCode !== "ALL") {
    const resolved = await resolveExamIdAndCode(req.query.examCode);
    examCode = resolved.examCode;
    examId = resolved.examId;
  } else if (req.query.exam) {
    const resolved = await resolveExamIdAndCode(req.query.exam);
    examCode = resolved.examCode;
    examId = resolved.examId;
  } else if (!examCode && !examId && req.user && req.user.role !== "admin") {
    const resolved = await resolveExamIdAndCode("NEET_UG");
    examCode = resolved.examCode;
    examId = resolved.examId;
  }

  if (examCode === "UPSC_CSE") {
    const canonicalUPSCSubjects = [
      "History",
      "Geography",
      "Economy",
      "Polity",
      "General Science",
      "Social Development",
      "Biodiversity",
      "Climate Change"
    ];

    const subjectCounts = {};
    for (const sub of canonicalUPSCSubjects) {
      const subFilter = {
        questionType: "PYQ",
        isActive: true,
        isPublished: true,
        examCode: "UPSC_CSE",
        subject: sub
      };
      if (examId) {
        const rawExamId = typeof examId === 'object' && examId._id ? examId._id : examId;
        subFilter.exam = rawExamId;
      }
      const count = await Question.countDocuments(subFilter);
      subjectCounts[sub] = count;
    }

    return res.status(200).json(new ApiResponse(200, "PYQ subjects fetched successfully.", {
      subjects: canonicalUPSCSubjects,
      counts: subjectCounts
    }));
  }

  if (examCode === "NEET_UG") {
    const canonicalNEETSubjects = ["Biology", "Physics", "Chemistry"];
    const subjectCounts = {};
    for (const sub of canonicalNEETSubjects) {
      const subFilter = {
        questionType: "PYQ",
        isActive: true,
        isPublished: true,
        examCode: "NEET_UG",
        subject: sub
      };
      if (examId) {
        const rawExamId = typeof examId === 'object' && examId._id ? examId._id : examId;
        subFilter.exam = rawExamId;
      }
      const count = await Question.countDocuments(subFilter);
      subjectCounts[sub] = count;
    }

    return res.status(200).json(new ApiResponse(200, "PYQ subjects fetched successfully.", {
      subjects: canonicalNEETSubjects,
      counts: subjectCounts
    }));
  }

  if (examCode === "JEE_MAIN" || examCode === "JEE_ADVANCED") {
    const canonicalJEESubjects = ["Physics", "Chemistry", "Mathematics"];
    const subjectCounts = {};
    for (const sub of canonicalJEESubjects) {
      const subFilter = {
        questionType: "PYQ",
        isActive: true,
        isPublished: true,
        examCode: examCode,
        subject: sub
      };
      if (examId) {
        const rawExamId = typeof examId === 'object' && examId._id ? examId._id : examId;
        subFilter.exam = rawExamId;
      }
      const count = await Question.countDocuments(subFilter);
      subjectCounts[sub] = count;
    }

    return res.status(200).json(new ApiResponse(200, "PYQ subjects fetched successfully.", {
      subjects: canonicalJEESubjects,
      counts: subjectCounts
    }));
  }

  const filter = {
    questionType: "PYQ",
    isActive: true,
    isPublished: true,
  };

  if (req.user && req.user.role !== "admin") {
    if (examId) {
      const rawExamId = typeof examId === 'object' && examId._id ? examId._id : examId;
      filter.exam = rawExamId;
    }
    if (examCode) {
      filter.examCode = examCode;
    }

    // Apply strict contamination blocker for subjects calculation as well (excluding 'mathematical expression' for engineering exams)
    filter.$and = filter.$and || [];
    if (examCode === "JEE_ADVANCED") {
      filter.$and.push(
        { questionText: { $exists: true, $nin: ["", null] } },
        { questionText: { $not: /UPSC|reaction sequence|physical scenario|Mock Question/i } },
        { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
        { questionText: { $regex: /^.{5,}$/ } },
        { source: { $not: /UPSC/i } }
      );
    } else if (examCode !== "UPSC_CSE") {
      filter.$and.push(
        { questionText: { $exists: true, $nin: ["", null] } },
        { questionText: { $not: /JEE Advanced|UPSC|reaction sequence|physical scenario|Mock Question/i } },
        { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
        { questionText: { $regex: /^.{5,}$/ } },
        { source: { $not: /JEE Advanced|UPSC/i } }
      );
    } else {
      filter.$and.push(
        { questionText: { $exists: true, $nin: ["", null] } },
        { questionText: { $regex: /^.{5,}$/ } }
      );
    }
  }

  let subjects = await Question.distinct("subject", filter);

  if (req.user && req.user.role !== "admin") {
    if (examCode === "JEE_MAIN" || examCode === "JEE_ADVANCED") {
      subjects = subjects.filter(sub => ["Physics", "Chemistry", "Mathematics"].includes(sub));
      if (subjects.length === 0) {
        subjects = ["Physics", "Chemistry", "Mathematics"];
      }
    } else if (examCode === "NEET_UG") {
      subjects = subjects.filter(sub => ["Biology", "Physics", "Chemistry"].includes(sub));
      if (subjects.length === 0) {
        subjects = ["Biology", "Physics", "Chemistry"];
      }
    } else {
      subjects = subjects.filter(sub => ["Biology", "Physics", "Chemistry", "Mathematics", "History", "Geography", "Economy", "Polity", "General Science", "Social Development", "Biodiversity", "Climate Change"].includes(sub));
      if (subjects.length === 0) {
        subjects = ["History", "Geography", "Economy", "Polity", "General Science", "Social Development", "Biodiversity", "Climate Change"];
      }
    }
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "PYQ subjects fetched successfully.", subjects));
});

// ==========================================
// GET PYQ YEARS
// ==========================================

export const getPYQYears = asyncHandler(async (req, res) => {
  const filter = {
    questionType: "PYQ",
    isActive: true,
    isPublished: true,
    examYear: { $ne: null }
  };

  let examCode = req.query.examCode || req.user.activeExamCode || (req.user.activeExam && typeof req.user.activeExam === 'object' ? req.user.activeExam.code : null);
  let examId = req.query.exam || req.user.activeExam;

  if ((!examCode || !examId) && req.user && req.user.role !== "admin") {
    const studentProfile = await StudentProfile.findOne({ user: req.user._id }).populate("activeExam");
    if (studentProfile?.activeExam) {
      if (!req.query.examCode) {
        examCode = studentProfile.activeExam.code;
      }
      if (!req.query.exam) {
        examId = studentProfile.activeExam._id;
      }
    }
  }

  if (req.query.examCode && req.query.examCode !== "ALL") {
    const resolved = await resolveExamIdAndCode(req.query.examCode);
    examCode = resolved.examCode;
    examId = resolved.examId;
  } else if (req.query.exam) {
    const resolved = await resolveExamIdAndCode(req.query.exam);
    examCode = resolved.examCode;
    examId = resolved.examId;
  } else if (!examCode && !examId && req.user && req.user.role !== "admin") {
    const resolved = await resolveExamIdAndCode("NEET_UG");
    examCode = resolved.examCode;
    examId = resolved.examId;
  }

  if (req.user && req.user.role !== "admin") {
    if (examId) {
      const rawExamId = typeof examId === 'object' && examId._id ? examId._id : examId;
      filter.exam = rawExamId;
    }
    if (examCode) {
      filter.examCode = examCode;
    }

    // Apply strict contamination blocker
    filter.$and = filter.$and || [];
    filter.$and.push(
      { questionText: { $exists: true, $nin: ["", null] } },
      { questionText: { $not: /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario|Mock Question/i } },
      { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
      { questionText: { $regex: /^.{5,}$/ } },
      { source: { $not: /JEE Advanced|JEE Main|UPSC/i } },
      { "options.text": { $not: /Option [A-D]/i } }
    );
  }

  const years = await Question.distinct("examYear", filter);
  const filteredYears = years.filter(y => y !== 2011 && y !== 2012);
  filteredYears.sort((a, b) => b - a);

  return res
    .status(200)
    .json(new ApiResponse(200, "PYQ years fetched successfully.", filteredYears));
});

// ==========================================
// GET PYQ CHAPTERS
// ==========================================

export const getPYQChapters = asyncHandler(async (req, res) => {
  const { subject, year } = req.query;

  const filter = {
    questionType: "PYQ",
    isActive: true,
    isPublished: true,
  };

  let examCode = req.query.examCode || req.user.activeExamCode || (req.user.activeExam && typeof req.user.activeExam === 'object' ? req.user.activeExam.code : null);
  let examId = req.query.exam || req.user.activeExam;

  if ((!examCode || !examId) && req.user && req.user.role !== "admin") {
    const studentProfile = await StudentProfile.findOne({ user: req.user._id }).populate("activeExam");
    if (studentProfile?.activeExam) {
      if (!req.query.examCode) {
        examCode = studentProfile.activeExam.code;
      }
      if (!req.query.exam) {
        examId = studentProfile.activeExam._id;
      }
    }
  }

  if (req.query.examCode && req.query.examCode !== "ALL") {
    const resolved = await resolveExamIdAndCode(req.query.examCode);
    examCode = resolved.examCode;
    examId = resolved.examId;
  } else if (req.query.exam) {
    const resolved = await resolveExamIdAndCode(req.query.exam);
    examCode = resolved.examCode;
    examId = resolved.examId;
  } else if (!examCode && !examId && req.user && req.user.role !== "admin") {
    const resolved = await resolveExamIdAndCode("NEET_UG");
    examCode = resolved.examCode;
    examId = resolved.examId;
  }

  if (req.user && req.user.role !== "admin") {
    if (examId) {
      const rawExamId = typeof examId === 'object' && examId._id ? examId._id : examId;
      filter.exam = rawExamId;
    }
    if (examCode) {
      filter.examCode = examCode;
    }

    // Apply strict contamination blocker
    filter.$and = filter.$and || [];
    filter.$and.push(
      { questionText: { $exists: true, $nin: ["", null] } },
      { questionText: { $not: /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario|Mock Question/i } },
      { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
      { questionText: { $regex: /^.{5,}$/ } },
      { source: { $not: /JEE Advanced|JEE Main|UPSC/i } },
      { "options.text": { $not: /Option [A-D]/i } }
    );
  }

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

  let examCode = req.query.examCode || req.user.activeExamCode || (req.user.activeExam && typeof req.user.activeExam === 'object' ? req.user.activeExam.code : null);
  let examId = req.query.exam || req.user.activeExam;

  if ((!examCode || !examId) && req.user && req.user.role !== "admin") {
    const studentProfile = await StudentProfile.findOne({ user: req.user._id }).populate("activeExam");
    if (studentProfile?.activeExam) {
      if (!req.query.examCode) {
        examCode = studentProfile.activeExam.code;
      }
      if (!req.query.exam) {
        examId = studentProfile.activeExam._id;
      }
    }
  }

  if (req.query.examCode && req.query.examCode !== "ALL") {
    const resolved = await resolveExamIdAndCode(req.query.examCode);
    examCode = resolved.examCode;
    examId = resolved.examId;
  } else if (req.query.exam) {
    const resolved = await resolveExamIdAndCode(req.query.exam);
    examCode = resolved.examCode;
    examId = resolved.examId;
  } else if (!examCode && !examId && req.user && req.user.role !== "admin") {
    const resolved = await resolveExamIdAndCode("NEET_UG");
    examCode = resolved.examCode;
    examId = resolved.examId;
  }

  const filter = {
    questionType: "PYQ",
    examYear,
    isActive: true,
  };

  if (req.user && req.user.role !== "admin") {
    filter.isPublished = true;
    if (examId) {
      const rawExamId = typeof examId === 'object' && examId._id ? examId._id : examId;
      filter.exam = rawExamId;
    }
    if (examCode) {
      filter.examCode = examCode;
    }

    // Apply strict contamination blocker
    filter.$and = filter.$and || [];
    filter.$and.push(
      { questionText: { $exists: true, $nin: ["", null] } },
      { questionText: { $not: /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario|Mock Question/i } },
      { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
      { questionText: { $regex: /^.{5,}$/ } },
      { source: { $not: /JEE Advanced|JEE Main|UPSC/i } }
    );
  } else {
    if (req.query.exam) {
      filter.exam = req.query.exam;
    }
    if (req.query.examCode && req.query.examCode !== "ALL") {
      filter.examCode = req.query.examCode;
    }
  }

  const questions = await Question.find(filter)
    .select("-createdBy -__v")
    .sort({
      questionNumber: 1,
    })
    .lean();

  if (!questions.length) {
    throw new ApiError(404, `No PYQs found for ${examCode || 'NEET'} ${examYear}.`);
  }

  const subjectCounts = questions.reduce((result, question) => {
    result[question.subject] = (result[question.subject] || 0) + 1;

    return result;
  }, {});

  return res.status(200).json(
    new ApiResponse(200, "Full PYQ paper fetched successfully.", {
      exam: examCode || "NEET",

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

  const allowedSubjects = ["Biology", "Physics", "Chemistry", "Mathematics"];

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
    user: req.user,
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
