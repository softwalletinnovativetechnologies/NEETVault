import fs from "fs";
import XLSX from "xlsx";
import { createRequire } from "module";

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import Question from "../models/Question.model.js";
import { resolveExamIdAndCode } from "../utils/examResolver.js";

// =====================================================
// PDF PARSER
// =====================================================

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

// =====================================================
// READ PDF
// =====================================================

const readPDFFile = async (filePath) => {
  const buffer = fs.readFileSync(filePath);

  const data = await pdfParse(buffer);

  return {
    text: data.text || "",
    pages: data.numpages || 0,
  };
};

// =====================================================
// READ EXCEL / CSV
// =====================================================

const readQuestionFile = (filePath) => {
  let workbook;
  try {
    workbook = XLSX.readFile(filePath, { type: "file", cellText: true, cellDates: true, FS: "," });
  } catch (err) {
    throw new ApiError(400, "Failed to read Excel/CSV file: " + err.message);
  }

  const sheetName = workbook.SheetNames[0];

  if (!sheetName) {
    throw new ApiError(400, "Excel file does not contain any sheet.");
  }

  const worksheet = workbook.Sheets[sheetName];

  const range = XLSX.utils.decode_range(worksheet["!ref"] || "A1");
  if (range.e.c === 0) {
    const fileBuffer = fs.readFileSync(filePath);
    const text = fileBuffer.toString("utf8");
    const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
    if (lines.length > 0) {
      const delimiter = lines[0].includes(";") ? ";" : ",";
      workbook = XLSX.readFile(filePath, { type: "file", cellText: true, cellDates: true, FS: delimiter });
      const newSheetName = workbook.SheetNames[0];
      const newWorksheet = workbook.Sheets[newSheetName];
      if (newWorksheet) {
        worksheet["!ref"] = newWorksheet["!ref"];
        for (const k in newWorksheet) {
          if (Object.prototype.hasOwnProperty.call(newWorksheet, k)) {
            worksheet[k] = newWorksheet[k];
          }
        }
      }
    }
  }

  const rawData = XLSX.utils.sheet_to_json(worksheet, {
    defval: "",
    header: 1,
    raw: false,
  });

  if (!rawData || rawData.length === 0) {
    return [];
  }

  const headers = rawData[0].map((header) => {
    let cleanHeader = String(header || "").trim();
    // Remove UTF-8 BOM if present on the first header
    if (cleanHeader.charCodeAt(0) === 0xfeff) {
      cleanHeader = cleanHeader.slice(1);
    }
    return cleanHeader;
  });

  const rows = [];
  for (let i = 1; i < rawData.length; i++) {
    const rowArray = rawData[i];
    if (!rowArray || rowArray.every((cell) => String(cell).trim() === "")) {
      continue; // Skip blank trailing rows
    }
    const rowObj = {};
    for (let j = 0; j < headers.length; j++) {
      const header = headers[j];
      if (header) {
        const val = rowArray[j];
        rowObj[header] = val !== undefined && val !== null ? String(val).trim() : "";
      }
    }
    rows.push(rowObj);
  }

  return rows;
};

// =====================================================
// CLEAN VALUE
// =====================================================

const clean = (value) => {
  if (value === undefined || value === null) {
    return "";
  }

  return String(value).trim();
};

// =====================================================
// VALIDATE ROW
// =====================================================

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

  // -----------------------------------------
  // QUESTION TYPE
  // -----------------------------------------

  const questionType = clean(row.questionType).toUpperCase();

  if (questionType !== "PYQ" && questionType !== "PRACTICE") {
    errors.push("questionType must be PYQ or PRACTICE");
  }

  // -----------------------------------------
  // SUBJECT
  // -----------------------------------------

  const subject = clean(row.subject);

  if (!["Biology", "Physics", "Chemistry"].includes(subject)) {
    errors.push("subject must be Biology, Physics or Chemistry");
  }

  // -----------------------------------------
  // ANSWER
  // -----------------------------------------

  const answer = clean(row.answer).toUpperCase();

  if (!["A", "B", "C", "D"].includes(answer)) {
    errors.push("answer must be A, B, C or D");
  }

  // -----------------------------------------
  // PYQ YEAR
  // -----------------------------------------

  if (questionType === "PYQ" && !clean(row.year)) {
    errors.push("year is required for PYQ");
  }

  // -----------------------------------------
  // PYQ QUESTION NUMBER
  // -----------------------------------------

  if (questionType === "PYQ" && !clean(row.questionNumber)) {
    errors.push("questionNumber is required for PYQ");
  }

  return {
    valid: errors.length === 0,
    errors,
    rowNumber,
  };
};

// =====================================================
// BUILD PREVIEW QUESTION
// =====================================================

const buildPreviewQuestion = (row, rowNumber) => {
  return {
    row: rowNumber,

    questionType: clean(row.questionType).toUpperCase(),

    exam: clean(row.exam) || "NEET",

    year: clean(row.year) ? Number(row.year) : null,

    paperCode: clean(row.paperCode),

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

    isFreePractice: clean(row.isFreePractice).toLowerCase() === "true",
  };
};

// =====================================================
// PREVIEW IMPORT
// =====================================================

export const previewQuestionImport = asyncHandler(async (req, res) => {
  const excelFile = req.files?.file?.[0] || null;

  const pdfFile = req.files?.pdf?.[0] || null;

  console.log("\n========== IMPORT PREVIEW ==========");

  console.log("Excel:", excelFile?.originalname || "NONE");

  console.log("PDF:", pdfFile?.originalname || "NONE");

  console.log("====================================\n");

  // =================================================
  // NO FILE
  // =================================================

  if (!excelFile && !pdfFile) {
    throw new ApiError(400, "Please upload an Excel, CSV or PDF file.");
  }

  let rows = [];

  let pdfData = null;

  // =====================================================
  // PARSE NEET PDF QUESTIONS
  // Supports NEET format:
  // (1) option
  // (2) option
  // (3) option
  // (4) option
  // =====================================================

  const parseNEETPDFQuestions = (text) => {
    const questions = [];

    if (!text || !text.trim()) {
      return questions;
    }

    const normalizedText = text
      .replace(/\r/g, "")
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+/g, " ")
      .trim();

    // ---------------------------------------------------
    // Extract question blocks
    // ---------------------------------------------------

    const questionRegex =
      /(?:^|\n)\s*(\d{1,3})\.\s+([\s\S]*?)(?=\n\s*\d{1,3}\.\s+|$)/g;

    let match;

    while ((match = questionRegex.exec(normalizedText)) !== null) {
      const questionNumber = Number(match[1]);
      let block = match[2].trim();

      // NEET has exactly 180 questions.
      if (questionNumber < 1 || questionNumber > 180) {
        continue;
      }

      // -------------------------------------------------
      // Determine subject from official paper structure
      // -------------------------------------------------

      let subject = "Biology";

      if (questionNumber >= 1 && questionNumber <= 45) {
        subject = "Physics";
      } else if (questionNumber >= 46 && questionNumber <= 90) {
        subject = "Chemistry";
      } else if (questionNumber >= 91 && questionNumber <= 180) {
        subject = "Biology";
      }

      // -------------------------------------------------
      // Find the four numbered options
      // -------------------------------------------------

      const optionRegex =
        /(?:^|\n)\s*\(([1-4])\)\s*([\s\S]*?)(?=(?:\n\s*\([1-4]\)\s*)|$)/g;

      const options = [];

      let optionMatch;

      while ((optionMatch = optionRegex.exec(block)) !== null) {
        options.push({
          number: Number(optionMatch[1]),
          text: optionMatch[2].replace(/\s+/g, " ").trim(),
        });
      }

      // -------------------------------------------------
      // We need exactly 4 options
      // -------------------------------------------------

      if (options.length < 4) {
        continue;
      }

      // Only take first four
      const firstFourOptions = options.slice(0, 4);

      // -------------------------------------------------
      // Question text comes before option (1)
      // -------------------------------------------------

      const firstOptionIndex = block.search(/\(\s*1\s*\)/);

      if (firstOptionIndex === -1) {
        continue;
      }

      let questionText = block.substring(0, firstOptionIndex).trim();

      // -------------------------------------------------
      // Remove accidental Answer / Solution text
      // -------------------------------------------------

      questionText = questionText
        .replace(/\bAnswer\s*\([^)]*\)/gi, "")
        .replace(/\bSol\.\s*$/gi, "")
        .trim();

      if (!questionText) {
        continue;
      }

      // -------------------------------------------------
      // Convert numbered options to A/B/C/D
      // -------------------------------------------------

      const optionA = firstFourOptions[0]?.text || "";

      const optionB = firstFourOptions[1]?.text || "";

      const optionC = firstFourOptions[2]?.text || "";

      const optionD = firstFourOptions[3]?.text || "";

      if (!optionA || !optionB || !optionC || !optionD) {
        continue;
      }

      // -------------------------------------------------
      // Create question
      // -------------------------------------------------

      questions.push({
        questionType: "PYQ",

        exam: "NEET",

        year: 2019,

        paperCode: "Q2",

        questionNumber,

        subject,

        chapter: "Unclassified PYQ",

        topic: "NEET 2019 Q2",

        question: questionText,

        optionA,
        optionB,
        optionC,
        optionD,

        // Answer will be mapped separately
        answer: "",

        explanation: "",

        difficulty: "Medium",

        marks: 4,

        negativeMarks: 1,

        source:
          "NEET 2019 Question Paper with Solutions and Answers Keys for Code-Q2.pdf",
      });
    }

    return questions;
  };

  // =====================================================
  // EXTRACT NEET ANSWER KEY
  // =====================================================

  const extractNEETAnswerKey = (text) => {
    const answerMap = new Map();

    if (!text) {
      return answerMap;
    }

    /*
     * We take the LAST answer-key style mappings from
     * the document because the PDF also contains
     * "Answer (1)" inside individual solutions.
     */

    const matches = [
      ...text.matchAll(/\b(\d{1,3})\.\s*\((1|2|3|4)(?:\s*,\s*(1|2|3|4))?\)/g),
    ];

    for (const match of matches) {
      const questionNumber = Number(match[1]);

      if (questionNumber < 1 || questionNumber > 180) {
        continue;
      }

      const first = match[2];
      const second = match[3];

      let answer = "";

      const convert = (value) => {
        const map = {
          1: "A",
          2: "B",
          3: "C",
          4: "D",
        };

        return map[value] || "";
      };

      if (first) {
        answer = convert(first);
      }

      /*
       * Q130 in the source is (1,4).
       *
       * Your current Question schema only supports
       * one answer A/B/C/D.
       *
       * Therefore we do NOT silently convert this
       * into a fake single answer.
       */

      if (second) {
        answer = `${convert(first)},${convert(second)}`;
      }

      answerMap.set(questionNumber, answer);
    }

    return answerMap;
  };
  // =================================================
  // EXCEL / CSV
  // =================================================

  if (excelFile) {
    rows = readQuestionFile(excelFile.path);

    if (!rows.length) {
      throw new ApiError(400, "Uploaded Excel/CSV file is empty.");
    }
  }

  // =================================================
  // PDF
  // =================================================

  if (pdfFile) {
    pdfData = await readPDFFile(pdfFile.path);

    console.log("PDF PAGES:", pdfData.pages);

    console.log("PDF TEXT LENGTH:", pdfData.text.length);

    // ==========================================
    // EXTRACT REAL QUESTIONS
    // ==========================================

    const pdfQuestions = parseNEETPDFQuestions(pdfData.text);

    console.log("PDF QUESTIONS DETECTED:", pdfQuestions.length);

    // ==========================================
    // EXTRACT ANSWER KEY
    // ==========================================

    const answerKey = extractNEETAnswerKey(pdfData.text);

    console.log("ANSWER KEY ENTRIES:", answerKey.size);

    // ==========================================
    // MAP ANSWERS
    // ==========================================

    pdfQuestions.forEach((question) => {
      const answer = answerKey.get(question.questionNumber);

      if (answer) {
        question.answer = answer;
      }
    });

    // ==========================================
    // REMOVE QUESTIONS WITHOUT USABLE ANSWER
    // ==========================================

    rows = pdfQuestions.filter((question) =>
      ["A", "B", "C", "D"].includes(question.answer),
    );

    console.log("PDF QUESTIONS READY:", rows.length);
  }

  // =================================================
  // VALIDATE EXCEL QUESTIONS
  // =================================================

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

    preview.push(buildPreviewQuestion(row, rowNumber));
  });

  // =================================================
  // DELETE EXCEL TEMP FILE
  // =================================================

  if (excelFile) {
    fs.unlink(excelFile.path, (error) => {
      if (error) {
        console.log("Excel temp file delete warning:", error.message);
      }
    });
  }

  // =================================================
  // KEEP PDF
  // =================================================
  //
  // IMPORTANT:
  // PDF is NOT deleted here.
  //
  // We will later attach it to imported
  // questions as the original source document.
  //
  // =================================================

  // =================================================
  // RESPONSE
  // =================================================

  return res.status(200).json(
    new ApiResponse(200, "Import files processed successfully.", {
      totalRows: rows.length,

      validRows: preview.length,

      invalidRows: errors.length,

      preview,

      errors,

      hasExcel: Boolean(excelFile),

      hasPDF: Boolean(pdfFile),

      pdf: pdfFile
        ? {
            uploaded: true,

            originalName: pdfFile.originalname,

            fileName: pdfFile.filename,

            filePath: pdfFile.path,

            fileSize: pdfFile.size,

            pages: pdfData?.pages || 0,

            textLength: pdfData?.text?.length || 0,

            extractedText: pdfData?.text || "",
          }
        : null,
    }),
  );
});

// =====================================================
// IMPORT QUESTIONS
// =====================================================

export const importQuestions = asyncHandler(async (req, res) => {
  const { questions, sourceType, sourcePdf } = req.body;

  // =================================================
  // VALIDATE QUESTIONS
  // =================================================

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new ApiError(400, "No questions available for import.");
  }

  // =================================================
  // BUILD MONGOOSE DOCUMENTS WITH EXAM RESOLUTION
  // =================================================

  const documents = [];
  for (const question of questions) {
    const rawExam = question.exam || (question.questionType === "PYQ" ? "NEET" : "NEETVault");
    const { examId, examCode } = await resolveExamIdAndCode(rawExam);

    console.log("=== DIAGNOSTIC LOG (IMPORT QUESTION) ===");
    console.log("Incoming exam value:", rawExam);
    console.log("Resolved Exam _id:", examId);
    console.log("Resolved exam code:", examCode);
    console.log("Type of value assigned to exam:", typeof examId, examId?.constructor?.name);
    console.log("==========================================");

    documents.push({
      questionType: question.questionType,
      exam: examId,
      examCode: examCode,
      examYear: question.questionType === "PYQ" ? question.year : null,

    paperCode: question.paperCode || "",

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
    });
  }

  // =================================================
  // INSERT
  // =================================================

  const inserted = await Question.insertMany(documents, {
    ordered: false,
  });

  // =================================================
  // RESPONSE
  // =================================================

  return res.status(201).json(
    new ApiResponse(201, "Questions imported successfully.", {
      imported: inserted.length,

      sourceType: sourceType || "EXCEL",

      sourcePdf: sourcePdf || "",
    }),
  );
});
