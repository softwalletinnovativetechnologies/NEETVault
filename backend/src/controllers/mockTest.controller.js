import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import mongoose from "mongoose";
import MockTest from "../models/MockTest.model.js";
import TestAttempt from "../models/TestAttempt.model.js";
import Question from "../models/Question.model.js";
import { isValidMCQ, normalizeQuestionOptions } from "../utils/mcqValidation.js";

const createMockTest = asyncHandler(async (req, res) => {
  let { title, description, durationMinutes, questions, exam, markingScheme, isActive, overrideReuse, autoSelectCount } = req.body;

  // If autoSelectCount is requested (e.g. 15-20), automatically pick questions for the exam without duplication
  if (autoSelectCount && (!questions || questions.length === 0)) {
    const count = Number(autoSelectCount);
    if (isNaN(count) || count < 15 || count > 20) {
      return res.status(400).json(new ApiResponse(400, "Auto-select count must be between 15 and 20."));
    }
    if (!exam) {
      return res.status(400).json(new ApiResponse(400, "Target exam is required for auto-selecting questions."));
    }

    // Find all published mock tests for this exam and collect used question IDs
    const existingPublishedTests = await MockTest.find({ exam: exam, isActive: true });
    const usedQuestionIds = new Set();
    existingPublishedTests.forEach(test => {
      if (test.questions && Array.isArray(test.questions)) {
        test.questions.forEach(qid => usedQuestionIds.add(qid.toString()));
      }
    });

    // Query active questions for this exam excluding used ones
    const availableQuestions = await Question.find({
      exam: exam,
      isActive: true,
      _id: { $nin: Array.from(usedQuestionIds) }
    });

    // Filter using strict isValidMCQ utility
    const validAvailable = availableQuestions.filter(q => isValidMCQ(q));

    if (validAvailable.length < count) {
      return res.status(400).json(new ApiResponse(400, `Not enough unused valid MCQ questions available for this exam. Required: ${count}, Available: ${validAvailable.length} valid MCQs.`));
    }

    // Shuffle and pick `count` questions randomly ensuring different eligible selections
    const shuffled = validAvailable.sort(() => 0.5 - Math.random());
    questions = shuffled.slice(0, count).map(q => q._id);
  }

  // 1. Validate question count (15 to 20)
  if (!questions || !Array.isArray(questions) || questions.length < 15 || questions.length > 20) {
    return res.status(400).json(new ApiResponse(400, "A mock test must contain between 15 and 20 questions."));
  }

  // 2. Check for duplicate question IDs
  const uniqueQuestions = [...new Set(questions.map(q => q.toString()))];
  if (uniqueQuestions.length !== questions.length) {
    return res.status(400).json(new ApiResponse(400, "Duplicate questions are not allowed within the same mock test."));
  }

  // 3. Verify all question IDs exist, are active, and pass strict MCQ validation
  const dbQuestions = await Question.find({ _id: { $in: questions } });

  if (dbQuestions.length !== questions.length) {
    return res.status(400).json(new ApiResponse(400, "One or more selected question IDs do not exist."));
  }

  for (const q of dbQuestions) {
    if (!q.isActive) {
      return res.status(400).json(new ApiResponse(400, `Question "${(q.questionText || "").substring(0, 30)}..." is inactive.`));
    }

    if (!isValidMCQ(q)) {
      return res.status(400).json(new ApiResponse(400, `Question "${(q.questionText || "").substring(0, 30)}..." is not a valid MCQ with 4 options and a correct answer.`));
    }

    // 4. Verify exam compatibility if exam is provided on mock test
    if (exam && q.exam && q.exam.toString() !== exam.toString()) {
      return res.status(400).json(new ApiResponse(400, "Questions from another exam cannot be mixed into this mock test."));
    }
  }

  // 5. Exclude & validate against previously used questions in published mock tests for the same exam
  if (exam) {
    const existingPublishedTests = await MockTest.find({ exam: exam, isActive: true });
    const usedQuestionIds = new Set();
    existingPublishedTests.forEach(test => {
      if (test.questions && Array.isArray(test.questions)) {
        test.questions.forEach(qid => usedQuestionIds.add(qid.toString()));
      }
    });

    const repeatedSelected = questions.filter(qid => usedQuestionIds.has(qid.toString()));
    if (repeatedSelected.length > 0 && !overrideReuse) {
      return res.status(400).json(new ApiResponse(400, `Validation Error: ${repeatedSelected.length} selected question(s) have already appeared in existing mock tests for this exam. Reusing questions is not allowed unless admin override is enabled.`));
    }
  }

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

  // Filter out any invalid questions from mockTest.questions to ensure student never receives descriptive or invalid questions
  const validQuestions = (mockTest.questions || []).filter(q => isValidMCQ(q));
  if (validQuestions.length < 15) {
    return res.status(400).json(new ApiResponse(400, `This mock test contains only ${validQuestions.length} valid MCQ questions. Minimum 15 required. Please contact admin.`));
  }

  // Check if there is an explicit request for a new retake
  const isRetake = req.query.retake === "true" || req.body?.retake === true;

  let existingAttempt = await TestAttempt.findOne({
    student: req.user._id,
    $or: [{ mockTest: mockTestId }, { test: mockTestId }],
    isSubmitted: false,
  }).populate("answers.question");

  if (existingAttempt) {
    // Filter out invalid questions from existing attempt answers as well
    const filteredAnswers = existingAttempt.answers.filter(a => a.question && isValidMCQ(a.question));
    const normalizedMockTestObj = mockTest.toObject();
    normalizedMockTestObj.questions = validQuestions.map(q => normalizeQuestionOptions(q));

    return res.status(200).json(new ApiResponse(200, isRetake ? "Existing active attempt returned for retake" : "Resuming test", {
      ...existingAttempt.toObject(),
      answers: filteredAnswers,
      mockTest: normalizedMockTestObj
    }));
  }

  try {
    const newAttempt = await TestAttempt.create({
      student: req.user._id,
      mockTest: mockTestId,
      test: mockTestId,
      answers: validQuestions.map((q) => ({ question: q._id })),
      totalQuestions: validQuestions.length,
    });

    const populatedAttempt = await TestAttempt.findById(newAttempt._id).populate("answers.question");
    const normalizedMockTestObj = mockTest.toObject();
    normalizedMockTestObj.questions = validQuestions.map(q => normalizeQuestionOptions(q));

    return res.status(201).json(new ApiResponse(201, "Test started", {
      ...populatedAttempt.toObject(),
      answers: populatedAttempt.answers.filter(a => a.question && isValidMCQ(a.question)),
      mockTest: normalizedMockTestObj
    }));
  } catch (err) {
    if (err.code === 11000) {
      const concurrentExistingAttempt = await TestAttempt.findOne({
        student: req.user._id,
        $or: [{ mockTest: mockTestId }, { test: mockTestId }],
        isSubmitted: false,
      }).populate("answers.question");

      if (concurrentExistingAttempt) {
        const normalizedMockTestObj = mockTest.toObject();
        normalizedMockTestObj.questions = validQuestions.map(q => normalizeQuestionOptions(q));

        return res.status(200).json(new ApiResponse(200, "Resuming test (concurrent request handled)", {
          ...concurrentExistingAttempt.toObject(),
          answers: concurrentExistingAttempt.answers.filter(a => a.question && isValidMCQ(a.question)),
          mockTest: normalizedMockTestObj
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
  const validQuestions = (mockTest?.questions || []).filter(q => isValidMCQ(q));
  if (validQuestions.length < 15) {
    return res.status(400).json(new ApiResponse(400, `This mock test contains only ${validQuestions.length} valid MCQ questions. Minimum 15 required.`));
  }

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
      const question = validQuestions.find((q) => q._id.toString() === ans.question);
      if (!question) return;

      const qCorrectMarks = question.marks !== undefined ? question.marks : markingScheme.correctMarks;
      const qNegativeMarks = question.negativeMarks !== undefined ? question.negativeMarks : markingScheme.negativeMarks;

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
  attempt.totalQuestions = validQuestions.length;
  attempt.timeTakenSeconds = timeTakenSeconds || attempt.timeTakenSeconds || 0;
  attempt.isSubmitted = true;
  attempt.submittedAt = new Date();

  await attempt.save();

  return res.status(200).json(new ApiResponse(200, "Test submitted successfully", attempt));
});

const getTestResult = asyncHandler(async (req, res) => {
  const { mockTestId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(mockTestId)) {
    return res.status(400).json(new ApiResponse(400, "Invalid mock test ID"));
  }

  const attempt = await TestAttempt.findOne({
    student: req.user._id,
    $or: [{ mockTest: mockTestId }, { test: mockTestId }],
    isSubmitted: true,
  }).sort({ submittedAt: -1 }).populate("answers.question");

  if (!attempt) {
    return res.status(404).json(new ApiResponse(404, "Submitted test attempt not found"));
  }

  return res.status(200).json(new ApiResponse(200, "Test result retrieved", attempt));
});

const getTestResultById = asyncHandler(async (req, res) => {
  const { attemptId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(attemptId)) {
    return res.status(400).json(new ApiResponse(400, "Invalid attempt ID"));
  }

  const attempt = await TestAttempt.findById(attemptId).populate("answers.question").populate("mockTest");
  if (!attempt) {
    return res.status(404).json(new ApiResponse(404, "Test attempt not found"));
  }

  return res.status(200).json(new ApiResponse(200, "Test result retrieved", attempt));
});

const getAllTestAttempts = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { student: req.user._id };
  const attempts = await TestAttempt.find(filter).populate("mockTest", "title durationMinutes exam").populate("student", "fullName email");
  return res.status(200).json(new ApiResponse(200, "Test attempts retrieved", attempts));
});

const updateMockTest = asyncHandler(async (req, res) => {
  const { mockTestId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(mockTestId)) {
    return res.status(400).json(new ApiResponse(400, "Invalid mock test ID"));
  }

  let { title, description, durationMinutes, questions, markingScheme, isActive, exam } = req.body;

  const existingTest = await MockTest.findById(mockTestId);
  if (!existingTest) {
    return res.status(404).json(newApiResponse(404, "Mock test not found"));
  }

  const targetExam = exam || existingTest.exam;
  const targetQuestions = questions || existingTest.questions;

  if (targetQuestions && Array.isArray(targetQuestions)) {
    if (targetQuestions.length < 15 || targetQuestions.length > 20) {
      return res.status(400).json(new ApiResponse(400, "A mock test must contain between 15 and 20 questions."));
    }

    const uniqueQuestions = [...new Set(targetQuestions.map(q => q.toString()))];
    if (uniqueQuestions.length !== targetQuestions.length) {
      return res.status(400).json(new ApiResponse(400, "Duplicate questions are not allowed within the same mock test."));
    }

    const dbQuestions = await Question.find({ _id: { $in: targetQuestions } });
    if (dbQuestions.length !== targetQuestions.length) {
      return res.status(400).json(new ApiResponse(400, "One or more selected question IDs do not exist."));
    }

    for (const q of dbQuestions) {
      if (!isValidMCQ(q)) {
        return res.status(400).json(new ApiResponse(400, `Question "${(q.questionText || "").substring(0, 30)}..." is not a valid MCQ with 4 options and a correct answer.`));
      }
    }
  }

  const updatedMockTest = await MockTest.findByIdAndUpdate(
    mockTestId,
    {
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(durationMinutes && { durationMinutes }),
      ...(questions && { questions: targetQuestions }),
      ...(markingScheme && { markingScheme }),
      ...(isActive !== undefined && { isActive }),
      ...(exam && { exam }),
    },
    { new: true, runValidators: true }
  );

  return res.status(200).json(new ApiResponse(200, "Mock test updated successfully", updatedMockTest));
});

const deleteMockTest = asyncHandler(async (req, res) => {
  const { mockTestId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(mockTestId)) {
    return res.status(400).json(new ApiResponse(400, "Invalid mock test ID"));
  }

  const attempts = await TestAttempt.find({ $or: [{ mockTest: mockTestId }, { test: mockTestId }] });
  if (attempts.length > 0) {
    const mockTest = await MockTest.findByIdAndUpdate(
      mockTestId,
      { isActive: false },
      { new: true }
    );
    return res.status(200).json(new ApiResponse(200, "Mock test has existing attempts; deactivated instead of deleted.", mockTest));
  }

  const mockTest = await MockTest.findByIdAndDelete(mockTestId);
  if (!mockTest) {
    return res.status(404).json(new ApiResponse(404, "Mock test not found"));
  }

  return res.status(200).json(new ApiResponse(200, "Mock test deleted successfully", mockTest));
});

export { createMockTest, getAllMockTests, startTest, submitTest, getTestResult, getTestResultById, getAllTestAttempts, updateMockTest, deleteMockTest };
