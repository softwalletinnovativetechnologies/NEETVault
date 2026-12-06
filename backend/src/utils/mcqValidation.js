import mongoose from "mongoose";

/**
 * Validates whether a question document or object is a strict valid MCQ with 4 options and a correct answer.
 * Supports both string array options and object array options (e.g., [{label: "A", text: "..."}, ...]).
 */
export const isValidMCQ = (q) => {
  if (!q) return false;

  // 1. Must have questionText
  const text = q.questionText || q.text;
  if (!text || typeof text !== "string" || text.trim() === "") {
    return false;
  }

  // 2. Reject explicit descriptive/subjective/essay questions or types
  if (
    q.type === "descriptive" ||
    q.type === "subjective" ||
    q.isDescriptive === true ||
    q.paperCode?.includes("MAINS") ||
    q.isMains === true
  ) {
    return false;
  }

  // 3. Must have options array
  const rawOptions = q.options;
  if (!rawOptions || !Array.isArray(rawOptions) || rawOptions.length !== 4) {
    return false;
  }

  // 4. Normalize and validate each option
  const normalizedOptions = [];
  const expectedLabels = ["A", "B", "C", "D"];

  for (let i = 0; i < rawOptions.length; i++) {
    const opt = rawOptions[i];
    let optText = "";
    let optLabel = expectedLabels[i];

    if (typeof opt === "string") {
      optText = opt;
    } else if (opt && typeof opt === "object") {
      optText = opt.text || opt.optionText || "";
      if (opt.label && expectedLabels.includes(opt.label)) {
        optLabel = opt.label;
      }
    }

    if (!optText || typeof optText !== "string" || optText.trim() === "") {
      return false;
    }

    normalizedOptions.push({ label: optLabel, text: optText.trim() });
  }

  // Ensure unique option texts
  const uniqueTexts = new Set(normalizedOptions.map(o => o.text));
  if (uniqueTexts.size !== 4) {
    return false;
  }

  // 5. Must have a valid correct answer matching one of A, B, C, D (or array of them for multi-correct)
  const correctAnswer = q.correctAnswer;
  if (correctAnswer === undefined || correctAnswer === null || correctAnswer === "") {
    return false;
  }

  if (Array.isArray(correctAnswer)) {
    if (correctAnswer.length === 0) return false;
    for (const ans of correctAnswer) {
      if (!expectedLabels.includes(String(ans).trim().toUpperCase())) {
        return false;
      }
    }
  } else {
    const ansStr = String(correctAnswer).trim().toUpperCase();
    if (!expectedLabels.includes(ansStr)) {
      return false;
    }
  }

  return true;
};

/**
 * Returns the exact rejection reason if a question is invalid, or null if valid.
 */
export const getMCQRejectionReason = (q) => {
  if (!q) return "Question object is null or undefined";

  const text = q.questionText || q.text;
  if (!text || typeof text !== "string" || text.trim() === "") {
    return "Missing or empty questionText";
  }

  if (
    q.type === "descriptive" ||
    q.type === "subjective" ||
    q.isDescriptive === true ||
    q.paperCode?.includes("MAINS") ||
    q.isMains === true
  ) {
    return "Descriptive/subjective or Mains question type";
  }

  const rawOptions = q.options;
  if (!rawOptions || !Array.isArray(rawOptions) || rawOptions.length !== 4) {
    return `Invalid options count: ${rawOptions?.length || 0} (expected exactly 4)`;
  }

  const normalizedOptions = [];
  const expectedLabels = ["A", "B", "C", "D"];

  for (let i = 0; i < rawOptions.length; i++) {
    const opt = rawOptions[i];
    let optText = "";
    let optLabel = expectedLabels[i];

    if (typeof opt === "string") {
      optText = opt;
    } else if (opt && typeof opt === "object") {
      optText = opt.text || opt.optionText || "";
      if (opt.label && expectedLabels.includes(opt.label)) {
        optLabel = opt.label;
      }
    }

    if (!optText || typeof optText !== "string" || optText.trim() === "") {
      return `Option at index ${i} has empty or missing text`;
    }

    normalizedOptions.push({ label: optLabel, text: optText.trim() });
  }

  const uniqueTexts = new Set(normalizedOptions.map(o => o.text));
  if (uniqueTexts.size !== 4) {
    return "Options are not distinct (duplicate option texts found)";
  }

  const correctAnswer = q.correctAnswer;
  if (correctAnswer === undefined || correctAnswer === null || correctAnswer === "") {
    return "Missing correct answer";
  }

  if (Array.isArray(correctAnswer)) {
    if (correctAnswer.length === 0) return "Empty correct answer array";
    for (const ans of correctAnswer) {
      if (!expectedLabels.includes(String(ans).trim().toUpperCase())) {
        return `Invalid correct answer in array: ${ans}`;
      }
    }
  } else {
    const ansStr = String(correctAnswer).trim().toUpperCase();
    if (!expectedLabels.includes(ansStr)) {
      return `Invalid correct answer value: ${correctAnswer}`;
    }
  }

  return null;
};

export const normalizeQuestionOptions = (q) => {
  if (!q) return q;
  const qObj = typeof q.toObject === "function" ? q.toObject() : { ...q };
  
  // Clean questionText from leading legacy numbering prefixes like "Q13. Q8" or "Q13." or "13." or similar if present
  if (qObj.questionText && typeof qObj.questionText === "string") {
    // Strip leading patterns like ^(?:Q\d+\.\s*)*(?:Q\d+|\d+)\.\s*
    // For example "Q13. Q8 What is..." -> "What is..."
    // Let's do a robust clean: remove leading "Q<num>. " or "<num>. " if repeated
    let cleaned = qObj.questionText;
    // Remove leading Q# . or number . patterns repetitively
    cleaned = cleaned.replace(/^(?:Q\d+\.\s*)+/i, "");
    cleaned = cleaned.replace(/^(?:Q\d+|\d+)\.\s*/i, "");
    qObj.questionText = cleaned.trim();
  }

  if (!Array.isArray(qObj.options)) return qObj;

  const expectedLabels = ["A", "B", "C", "D"];
  qObj.options = qObj.options.map((opt, idx) => {
    const label = expectedLabels[idx] || String.fromCharCode(65 + idx);
    if (typeof opt === "string") {
      return { label, text: opt };
    }
    return {
      label: opt.label || label,
      text: opt.text || opt.optionText || "",
    };
  });

  return qObj;
};
