import mongoose from "mongoose";

import Question from "../models/Question.model.js";
import StudentProfile from "../models/StudentProfile.model.js";
import Exam from "../models/Exam.model.js";

import QuestionAttemptRepository from "../repositories/questionAttempt.repository.js";

import PracticeAccessService from "./practiceAccess.service.js";

import ApiError from "../utils/ApiError.js";

class QuestionAttemptService {
  // ==========================================
  // SUBMIT ANSWER
  // ==========================================

  async submitAttempt(
    studentId,
    { questionId, selectedAnswer, timeTaken = 0, isBookmarked = false },
  ) {
    // ==========================================
    // BASIC VALIDATION
    // ==========================================

    if (!studentId) {
      throw new ApiError(401, "Student authentication required.");
    }

    if (!questionId) {
      throw new ApiError(400, "Question ID is required.");
    }

    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      throw new ApiError(400, "Invalid question ID.");
    }

    if (!["A", "B", "C", "D"].includes(selectedAnswer)) {
      throw new ApiError(400, "Selected answer must be A, B, C or D.");
    }

    const safeTimeTaken = Math.max(Number(timeTaken) || 0, 0);

    // ==========================================
    // START SESSION
    // ==========================================

    const session = await mongoose.startSession();

    try {
      let responseData = null;

      await session.withTransaction(async () => {
        // ==========================================
        // FIND QUESTION
        // ==========================================

        const question = await Question.findOne({
          _id: questionId,
          isActive: true,
        }).session(session);

        if (!question) {
          throw new ApiError(404, "Question not found.");
        }

        // ==========================================
        // FETCH STUDENT PROFILE & ACTIVE EXAM
        // ==========================================

        const studentProfile = await StudentProfile.findOne({ user: studentId })
          .populate("activeExam")
          .session(session);

        let attemptExamId = question.exam || null;
        let attemptExamCode = "";

        if (studentProfile && studentProfile.activeExam) {
          attemptExamId = studentProfile.activeExam._id;
          attemptExamCode = studentProfile.activeExam.code || "";
        } else {
          const defaultExam = await Exam.findOne({ code: "NEET_UG" }).session(session) || await Exam.findOne({ code: "NEETVault" }).session(session) || await Exam.findOne().session(session);
          if (defaultExam) {
            attemptExamId = defaultExam._id;
            attemptExamCode = defaultExam.code || "";
          }
        }

        if (attemptExamId && !attemptExamCode) {
          const examDoc = await Exam.findById(attemptExamId).session(session);
          if (examDoc) {
            attemptExamCode = examDoc.code || "";
          }
        }

        // ==========================================
        // PRACTICE ACCESS
        // ==========================================

        if (question.questionType === "PRACTICE") {
          if (typeof PracticeAccessService.consumeQuestion !== "function") {
            throw new ApiError(
              500,
              "Practice access service is not configured correctly.",
            );
          }

          await PracticeAccessService.consumeQuestion({
            studentId,
            subject: question.subject,
            chapter: question.chapter,
            session,
          });
        }

        // ==========================================
        // CHECK CORRECT ANSWER
        // ==========================================

        const isCorrect = selectedAnswer === question.correctAnswer;

        // ==========================================
        // MARKING
        // ==========================================

        const marksObtained = isCorrect
          ? Number(question.marks ?? 4)
          : -Number(question.negativeMarks ?? 1);

        // ==========================================
        // CREATE ATTEMPT
        // ==========================================

        const attempt = await QuestionAttemptRepository.create(
          {
            student: studentId,
            question: question._id,
            questionType: question.questionType,
            subject: question.subject,
            chapter: question.chapter,
            examYear: question.examYear ?? null,
            exam: attemptExamId,
            examCode: attemptExamCode,
            selectedAnswer,
            correctAnswer: question.correctAnswer,
            isCorrect,
            isAttempted: true,
            marksObtained,
            timeTaken: safeTimeTaken,
            isBookmarked: Boolean(isBookmarked),
          },
          {
            session,
          },
        );

        // ==========================================
        // RESPONSE
        // ==========================================

        responseData = {
          attemptId: attempt._id,

          questionId: question._id,

          questionType: question.questionType,

          subject: question.subject,

          chapter: question.chapter,

          examYear: question.examYear ?? null,

          isCorrect,

          selectedAnswer,

          correctAnswer: question.correctAnswer,

          marksObtained,

          explanation: question.explanation || "",

          isBookmarked: attempt.isBookmarked,

          timeTaken: attempt.timeTaken,
        };
      });

      return responseData;
    } finally {
      await session.endSession();
    }
  }

  // ==========================================
  // GET STUDENT ATTEMPTS
  // ==========================================

  async getStudentAttempts(studentId) {
    if (!studentId) {
      throw new ApiError(401, "Student authentication required.");
    }

    return QuestionAttemptRepository.findByStudent(studentId);
  }

  // ==========================================
  // GET BOOKMARKS
  // ==========================================

  async getBookmarks(studentId) {
    if (!studentId) {
      throw new ApiError(401, "Student authentication required.");
    }

    return QuestionAttemptRepository.findBookmarks(studentId);
  }

  // ==========================================
  // REMOVE BOOKMARK
  // ==========================================

  async removeBookmark(studentId, questionId) {
    if (!studentId) {
      throw new ApiError(401, "Student authentication required.");
    }

    if (!questionId) {
      throw new ApiError(400, "Question ID is required.");
    }

    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      throw new ApiError(400, "Invalid question ID.");
    }

    const result = await QuestionAttemptRepository.removeBookmark(
      studentId,
      questionId,
    );

    if (!result.matchedCount) {
      throw new ApiError(404, "Bookmark not found.");
    }

    return {
      questionId,
      removed: result.modifiedCount > 0,
    };
  }

  // ==========================================
  // UPDATE BOOKMARK
  // ==========================================

  async updateBookmark(studentId, questionId, isBookmarked) {
    if (!studentId) {
      throw new ApiError(401, "Student authentication required.");
    }

    if (!questionId) {
      throw new ApiError(400, "Question ID is required.");
    }

    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      throw new ApiError(400, "Invalid question ID.");
    }

    const result = await QuestionAttemptRepository.updateBookmark(
      studentId,
      questionId,
      Boolean(isBookmarked),
    );

    if (!result.matchedCount) {
      throw new ApiError(404, "Question attempt not found.");
    }

    return {
      questionId,
      isBookmarked: Boolean(isBookmarked),
    };
  }

  // ==========================================
  // STUDENT ANALYTICS
  // ==========================================

  async getMyAnalytics(studentId) {
    if (!studentId) {
      throw new ApiError(401, "Student authentication required.");
    }

    const analytics =
      await QuestionAttemptRepository.getStudentAnalytics(studentId);

    const overall = analytics.overall?.[0] || {
      totalAttempts: 0,
      correctAnswers: 0,
      wrongAnswers: 0,
      totalScore: 0,
      totalTime: 0,
    };

    const calculateAccuracy = (correct, total) => {
      if (!total) {
        return 0;
      }

      return Number(((correct / total) * 100).toFixed(1));
    };

    const subjects = analytics.subjects.map((item) => ({
      subject: item._id,

      totalAttempts: item.totalAttempts,

      correctAnswers: item.correctAnswers,

      wrongAnswers: item.wrongAnswers,

      score: item.score,

      totalTime: item.totalTime,

      accuracy: calculateAccuracy(item.correctAnswers, item.totalAttempts),
    }));

    const chapters = analytics.chapters.map((item) => ({
      subject: item._id.subject,

      chapter: item._id.chapter,

      totalAttempts: item.totalAttempts,

      correctAnswers: item.correctAnswers,

      wrongAnswers: item.wrongAnswers,

      score: item.score,

      totalTime: item.totalTime,

      accuracy: calculateAccuracy(item.correctAnswers, item.totalAttempts),
    }));

    return {
      overall: {
        totalAttempts: overall.totalAttempts,

        correctAnswers: overall.correctAnswers,

        wrongAnswers: overall.wrongAnswers,

        totalScore: overall.totalScore,

        totalTime: overall.totalTime,

        accuracy: calculateAccuracy(
          overall.correctAnswers,
          overall.totalAttempts,
        ),
      },

      subjects,

      chapters,
    };
  }
}

export default new QuestionAttemptService();
