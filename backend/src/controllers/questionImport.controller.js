import fs from "fs";
import XLSX from "xlsx";

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import Question from "../models/Question.model.js";

// ==========================================
// READ EXCEL / CSV
// ==========================================

const readQuestionFile = (filePath) => {
  const workbook = XLSX.readFile(filePath);

  const sheetName = workbook.SheetNames[0];

  if (!sheetName) {
    throw new ApiError(400, "Excel file does not contain any sheet.");
  }

  const worksheet = workbook.Sheets[sheetName];

  return XLSX.utils.sheet_to_json(worksheet, {
    defval: "",
  });
};

// ==========================================
// NORMALIZE VALUE
// ==========================================

const clean = (value) => {
  if (value === undefined || value === null) {
    return "";
  }

  return String(value).trim();
};

// ==========================================
// VALIDATE ROW
// ==========================================

const validateRow = (row, rowNumber) => {
  const errors = [];

  const requiredFields = [
    "questionType",
    "subject",
    "chapter",
    "question",
    "optionA",
    "optionB",
    "optionC",
    "optionD",
    "answer",
  ];

  for (const field of requiredFields) {
    if (!clean(row[field])) {
      errors.push(`${field} is required`);
    }
  }

  const questionType = clean(row.questionType).toUpperCase();

  if (questionType !== "PYQ" && questionType !== "PRACTICE") {
    errors.push("questionType must be PYQ or PRACTICE");
  }

  const subject = clean(row.subject);

  if (!["Biology", "Physics", "Chemistry"].includes(subject)) {
    errors.push("subject must be Biology, Physics or Chemistry");
  }

  const answer = clean(row.answer).toUpperCase();

  if (!["A", "B", "C", "D"].includes(answer)) {
    errors.push("answer must be A, B, C or D");
  }

  // PYQ year validation
  if (questionType === "PYQ" && !clean(row.year)) {
    errors.push("year is required for PYQ");
  }

  // PYQ question number validation
  if (questionType === "PYQ" && !clean(row.questionNumber)) {
    errors.push("questionNumber is required for PYQ");
  }

  return {
    valid: errors.length === 0,
    errors,
    rowNumber,
  };
};

// ==========================================
// PREVIEW IMPORT
// ==========================================

export const previewQuestionImport = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Please upload an Excel or CSV file.");
  }

  const rows = readQuestionFile(req.file.path);

  if (!rows.length) {
    throw new ApiError(400, "Uploaded file is empty.");
  }

  const preview = [];

  const errors = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 2;

    const validation = validateRow(row, rowNumber);

    if (!validation.valid) {
      errors.push({
        row: rowNumber,
        errors: validation.errors,
      });

      return;
    }

    preview.push({
      row: rowNumber,

      questionType: clean(row.questionType).toUpperCase(),

      exam: clean(row.exam) || "NEET",

      year: clean(row.year) ? Number(row.year) : null,

      paperCode: clean(row.paperCode),

      // ==================================
      // NEW FIELD
      // ==================================

      questionNumber: clean(row.questionNumber)
        ? Number(row.questionNumber)
        : null,

      subject: clean(row.subject),

      chapter: clean(row.chapter),

      topic: clean(row.topic),

      question: clean(row.question),

      optionA: clean(row.optionA),

      optionB: clean(row.optionB),

      optionC: clean(row.optionC),

      optionD: clean(row.optionD),

      answer: clean(row.answer).toUpperCase(),

      explanation: clean(row.explanation),

      difficulty: clean(row.difficulty) || "Medium",

      marks: Number(row.marks || 4),

      negativeMarks: Number(row.negativeMarks || 1),
    });
  });

  // Remove temporary uploaded file
  fs.unlink(req.file.path, () => {});

  return res.status(200).json(
    new ApiResponse(200, "Question file validated successfully.", {
      totalRows: rows.length,

      validRows: preview.length,

      invalidRows: errors.length,

      preview,

      errors,
    }),
  );
});

// ==========================================
// IMPORT QUESTIONS
// ==========================================

export const importQuestions = asyncHandler(async (req, res) => {
  const { questions } = req.body;

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new ApiError(400, "No questions available for import.");
  }

  const documents = questions.map((question) => ({
    questionType: question.questionType,

    exam:
      question.questionType === "PYQ" ? question.exam || "NEET" : "NEETVault",

    examYear: question.questionType === "PYQ" ? question.year : null,

    paperCode: question.paperCode || "",

    // ==================================
    // NEW FIELD
    // ==================================

    questionNumber: question.questionNumber
      ? Number(question.questionNumber)
      : null,

    subject: question.subject,

    chapter: question.chapter,

    topic: question.topic || "",

    questionText: question.question,

    options: [
      {
        label: "A",
        text: question.optionA,
      },

      {
        label: "B",
        text: question.optionB,
      },

      {
        label: "C",
        text: question.optionC,
      },

      {
        label: "D",
        text: question.optionD,
      },
    ],

    correctAnswer: question.answer,

    explanation: question.explanation || "",

    difficulty: question.difficulty || "Medium",

    marks: Number(question.marks || 4),

    negativeMarks: Number(question.negativeMarks || 1),

    isFreePractice:
      question.questionType === "PRACTICE"
        ? Boolean(question.isFreePractice)
        : false,

    source: question.questionType === "PYQ" ? "NEET" : "NEETVault",

    isActive: true,

    createdBy: req.user._id,
  }));

  const inserted = await Question.insertMany(documents, {
    ordered: false,
  });

  return res.status(201).json(
    new ApiResponse(201, "Questions imported successfully.", {
      imported: inserted.length,
    }),
  );
});
