import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import mongoose from "mongoose";
import MockTest from "../models/MockTest.model.js";
import TestAttempt from "../models/TestAttempt.model.js";
import Question from "../models/Question.model.js";

const createMockTest = asyncHandler(async (req, res) => {
  const { title, description, durationMinutes, questions, exam, markingScheme, isActive } = req.body;
  const mockTest = await MockTest.create({
    title,
    description,
    durationMinutes,
    questions,
    exam: exam || null,
    markingScheme: markingScheme || { correctMarks: 4, negativeMarks: 1, unattemptedMarks: 0 },
    isActive: isActive !== undefined ? isActive : true,
    createdBy: req.user._id,
  });
  return res.status(201).json(new ApiResponse(201, "Mock test created", mockTest));
});

const getAllMockTests = asyncHandler(async (req, res) => {
  const { examId } = req.query;
  const filter = req.user.role === "admin" ? {} : { isActive: true };
  if (examId && mongoose.Types.ObjectId.isValid(examId)) {
    filter.exam = examId;
  }
  const mockTests = await MockTest.find(filter).populate("exam", "name code");
  return res.status(200).json(new ApiResponse(200, "Mock tests retrieved", mockTests));
});

const startTest = asyncHandler(async (req, res) => {
  const { mockTestId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(mockTestId)) {
    return res.status(400).json(new ApiResponse(400, "Invalid mock test ID"));
  }
  const mockTest = await MockTest.findById(mockTestId).populate("questions");
  if (!mockTest || !mockTest.isActive) {
    return res.status(404).json(new ApiResponse(404, "Test not found or inactive"));
  }

  // Check if there is an explicit request for a new retake
  const isRetake = req.query.retake === "true" || req.body?.retake === true;

  // 1. When retake=true, first check whether an active attempt already exists for the student and mockTest.
  // 2. If an active attempt exists, return that existing attempt instead of inserting another document.
  // 4. For normal Start and Resume, reuse the existing active attempt.
  let existingAttempt = await TestAttempt.findOne({
    student: req.user._id,
    $or: [{ mockTest: mockTestId }, { test: mockTestId }],
    isSubmitted: false,
  }).populate("answers.question");

  if (existingAttempt) {
    return res.status(200).json(new ApiResponse(200, isRetake ? "Existing active attempt returned for retake" : "Resuming test", {
      ...existingAttempt.toObject(),
      mockTest: {
        ...mockTest.toObject(),
        questions: existingAttempt.answers.map(a => a.question)
      }
    }));
  }

  // 3. If no active attempt exists and previous attempts are submitted, create a new attempt.
  try {
    const newAttempt = await TestAttempt.create({
      student: req.user._id,
      mockTest: mockTestId,
      test: mockTestId,
      answers: mockTest.questions.map((q) => ({ question: q._id })),
      totalQuestions: mockTest.questions.length,
    });

    const populatedAttempt = await TestAttempt.findById(newAttempt._id).populate("answers.question");

    return res.status(201).json(new ApiResponse(201, "Test started", {
      ...populatedAttempt.toObject(),
      mockTest: {
        ...mockTest.toObject(),
        questions: populatedAttempt.answers.map(a => a.question)
      }
    }));
  } catch (err) {
    // 5. Handle concurrent start requests safely.
    // 6. Do not catch E11000 and silently return success unless the existing active attempt is fetched and returned correctly.
    if (err.code === 11000) {
      const concurrentExistingAttempt = await TestAttempt.findOne({
        student: req.user._id,
        $or: [{ mockTest: mockTestId }, { test: mockTestId }],
        isSubmitted: false,
      }).populate("answers.question");

      if (concurrentExistingAttempt) {
        return res.status(200).json(new ApiResponse(200, "Resuming test (concurrent request handled)", {
          ...concurrentExistingAttempt.toObject(),
          mockTest: {
            ...mockTest.toObject(),
            questions: concurrentExistingAttempt.answers.map(a => a.question)
          }
        }));
      }
    }
    throw err;
  }
});

const submitTest = asyncHandler(async (req, res) => {
  const { mockTestId } = req.params;
  const { answers, timeTakenSeconds, attemptId } = req.body;
  if (!mongoose.Types.ObjectId.isValid(mockTestId)) {
    return res.status(400).json(new ApiResponse(400, "Invalid mock test ID"));
  }

  let attempt = null;
  if (attemptId && mongoose.Types.ObjectId.isValid(attemptId)) {
    attempt = await TestAttempt.findOne({
      _id: attemptId,
      student: req.user._id,
      $or: [{ mockTest: mockTestId }, { test: mockTestId }],
    });
  }

  if (!attempt) {
    attempt = await TestAttempt.findOne({
      student: req.user._id,
      $or: [{ mockTest: mockTestId }, { test: mockTestId }],
      isSubmitted: false,
    });
  }

  if (!attempt) {
    return res.status(404).json(new ApiResponse(404, "Active attempt not found"));
  }

  // Idempotent submission: if already submitted, return existing submitted result without overwriting
  if (attempt.isSubmitted) {
    return res.status(200).json(new ApiResponse(200, "Test already submitted", attempt));
  }

  const mockTest = await MockTest.findById(mockTestId).populate("questions");
  let score = 0;
  let correctAnswers = 0;
  let incorrectAnswers = 0;
  let unattemptedQuestions = 0;

  const markingScheme = mockTest?.markingScheme || {
    correctMarks: 4,
    negativeMarks: 1,
    unattemptedMarks: 0,
  };

  if (answers && Array.isArray(answers)) {
    answers.forEach((ans) => {
      const question = mockTest?.questions?.find((q) => q._id.toString() === ans.question);
      if (!question) return;

      const qCorrectMarks = question.marks !== undefined ? question.marks : markingScheme.correctMarks;
      const qNegativeMarks = question.negativeMarks !== undefined ? question.negativeMarks : markingScheme.negativeMarks;

      // Handle multi-correct or integer/numerical or single correct
      const isCorrect = Array.isArray(question.correctAnswer) && Array.isArray(ans.selectedOption)
        ? JSON.stringify(question.correctAnswer.sort()) === JSON.stringify(ans.selectedOption.sort())
        : ans.selectedOption === question.correctAnswer;

      if (!ans.selectedOption || (Array.isArray(ans.selectedOption) && ans.selectedOption.length === 0)) {
        unattemptedQuestions++;
        score += (markingScheme.unattemptedMarks || 0);
      } else if (isCorrect) {
        score += qCorrectMarks;
        correctAnswers++;
      } else {
        score -= qNegativeMarks;
        incorrectAnswers++;
      }
    });
  }

  attempt.answers = answers || attempt.answers;
  attempt.score = score;
  attempt.correctAnswers = correctAnswers;
  attempt.incorrectAnswers = incorrectAnswers;
  attempt.unattemptedQuestions = unattemptedQuestions;
  attempt.timeTakenSeconds = timeTakenSeconds !== undefined ? timeTakenSeconds : attempt.timeTakenSeconds;
  attempt.isSubmitted = true;
  attempt.submittedAt = new Date();

  try {
    await attempt.save();
  } catch (saveErr) {
    // Handle concurrent save race condition idempotently
    const reloaded = await TestAttempt.findById(attempt._id);
    if (reloaded && reloaded.isSubmitted) {
      return res.status(200).json(new ApiResponse(200, "Test already submitted", reloaded));
    }
    throw saveErr;
  }

  return res.status(200).json(new ApiResponse(200, "Test submitted", attempt));
});

const getTestResult = asyncHandler(async (req, res) => {
  const { mockTestId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(mockTestId)) {
    return res.status(400).json(new ApiResponse(400, "Invalid mock test ID"));
  }
  const attempt = await TestAttempt.findOne({
    student: req.user._id,
    mockTest: mockTestId,
    isSubmitted: true,
  });

  if (!attempt) {
    return res.status(404).json(new ApiResponse(404, "Result not found"));
  }

  return res.status(200).json(new ApiResponse(200, "Result retrieved", attempt));
});

const updateMockTest = asyncHandler(async (req, res) => {
  const { mockTestId } = req.params;
  const { title, description, durationMinutes, questions, exam, markingScheme, isActive } = req.body;
  const mockTest = await MockTest.findByIdAndUpdate(
    mockTestId,
    { title, description, durationMinutes, questions, exam, markingScheme, isActive },
    { new: true }
  );
  if (!mockTest) {
    return res.status(404).json(new ApiResponse(404, "Mock test not found"));
  }
  return res.status(200).json(new ApiResponse(200, "Mock test updated", mockTest));
});

const deleteMockTest = asyncHandler(async (req, res) => {
  const { mockTestId } = req.params;
  const attempts = await TestAttempt.find({ mockTest: mockTestId });
  if (attempts.length > 0) {
    const mockTest = await MockTest.findByIdAndUpdate(
      mockTestId,
      { isActive: false },
      { new: true }
    );
    if (!mockTest) {
      return res.status(404).json(new ApiResponse(404, "Mock test not found"));
    }
    return res.status(200).json(new ApiResponse(200, "Mock test has existing attempts and cannot be deleted. It has been deactivated instead.", { deactivated: true, mockTest }));
  }
  const mockTest = await MockTest.findByIdAndDelete(mockTestId);
  if (!mockTest) {
    return res.status(404).json(new ApiResponse(404, "Mock test not found"));
  }
  return res.status(200).json(new ApiResponse(200, "Mock test deleted", { deleted: true }));
});

const getAllTestAttempts = asyncHandler(async (req, res) => {
  const attempts = await TestAttempt.find({})
    .populate("student", "fullName email")
    .populate("mockTest", "title isActive")
    .populate("test", "title isActive")
    .sort({ createdAt: -1 });

  // Format attempts to normalize mockTest / test reference, handle orphaned records
  const processedAttempts = attempts.map(attempt => {
    const obj = attempt.toObject();
    if (!obj.mockTest && obj.test) {
      obj.mockTest = obj.test;
    }

    const hasValidStudent = !!(obj.student && (obj.student.fullName || obj.student.email));
    const testRef = obj.mockTest || obj.test;
    const hasValidTest = !!(testRef && testRef.title && testRef.isActive !== false);

    obj.hasValidStudent = hasValidStudent;
    obj.hasValidTest = hasValidTest;

    return obj;
  });

  // Filter out orphan IN_PROGRESS records (where student or test is missing/inactive)
  // Preserve historical submitted records even if student or test is missing/inactive
  const validAttempts = processedAttempts.filter(attempt => {
    if (attempt.isSubmitted) {
      return true; // preserve historical submitted results
    }
    // For in-progress attempts, require both valid student and valid active test
    return attempt.hasValidStudent && attempt.hasValidTest;
  });

  return res.status(200).json(new ApiResponse(200, "Test attempts retrieved", validAttempts));
});

const getTestResultById = asyncHandler(async (req, res) => {
  const { attemptId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(attemptId)) {
    return res.status(400).json(new ApiResponse(400, "Invalid attempt ID"));
  }
  const attempt = await TestAttempt.findById(attemptId);

  if (!attempt) {
    return res.status(404).json(new ApiResponse(404, "Result not found"));
  }

  return res.status(200).json(new ApiResponse(200, "Result retrieved", attempt));
});

export { createMockTest, getAllMockTests, startTest, submitTest, getTestResult, getTestResultById, getAllTestAttempts, updateMockTest, deleteMockTest };
