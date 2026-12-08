import QuestionRepository from "../repositories/question.repository.js";
import ApiError from "../utils/ApiError.js";

import PracticeAccessService from "./practiceAccess.service.js";

class QuestionService {
  // ==========================================
  // GET QUESTIONS
  // ==========================================

  async getQuestions(filters = {}) {
    return QuestionRepository.findAll(filters);
  }

  // ==========================================
  // GET QUESTION BY ID
  // ==========================================

  async getQuestionById(questionId) {
    const question = await QuestionRepository.findById(questionId);

    if (!question) {
      throw new ApiError(404, "Question not found.");
    }

    return question;
  }

  // ==========================================
  // GET SUBJECT QUESTIONS
  // ==========================================

  async getSubjectQuestions(subject) {
    const allowedSubjects = ["Biology", "Physics", "Chemistry", "Mathematics"];

    if (!allowedSubjects.includes(subject)) {
      throw new ApiError(400, "Invalid subject.");
    }

    return QuestionRepository.findBySubject(subject);
  }

  // ==========================================
  // GET CHAPTER QUESTIONS
  //
  // This remains available for admin/other use.
  // It is NOT used for subject-wise practice.
  // ==========================================

  async getChapterQuestions(subject, chapter) {
    if (!subject || !chapter) {
      throw new ApiError(400, "Subject and chapter are required.");
    }

    return QuestionRepository.findByChapter(subject, chapter);
  }

  // ==========================================
  // GET PRACTICE CHAPTERS
  //
  // Used only to display chapter information.
  // Student access is NOT chapter based.
  // ==========================================

  async getPracticeChapters(subject) {
    const allowedSubjects = ["Biology", "Physics", "Chemistry", "Mathematics"];

    if (!allowedSubjects.includes(subject)) {
      throw new ApiError(400, "Invalid subject.");
    }

    return QuestionRepository.findPracticeChapters
      ? QuestionRepository.findPracticeChapters(subject)
      : [];
  }

  // ==========================================
  // GET PRACTICE QUESTIONS
  //
  // IMPORTANT:
  // SUBJECT-WISE PRACTICE
  //
  // No chapter required.
  //
  // Biology = all Biology practice questions
  // Physics = all Physics practice questions
  // Chemistry = all Chemistry practice questions
  // ==========================================

  async getPracticeQuestions({
    studentId,
    subject,
    chapter,
    limit = 600,
    skip = 0,
    user,
  }) {
    const allowedSubjects = ["Biology", "Physics", "Chemistry", "Mathematics"];

    // ----------------------------------------
    // Validate subject
    // ----------------------------------------

    if (!allowedSubjects.includes(subject)) {
      throw new ApiError(400, "Invalid subject.");
    }

    // ----------------------------------------
    // IMPORTANT:
    // Chapter is now OPTIONAL.
    //
    // We intentionally DO NOT throw error
    // when chapter is missing.
    // ----------------------------------------

    const safeLimit = Math.min(Math.max(Number(limit) || 600, 1), 600);

    const safeSkip = Math.max(Number(skip) || 0, 0);

    // ----------------------------------------
    // GET STUDENT ACCESS
    // ----------------------------------------

    const access = await PracticeAccessService.getOrCreateAccess({
      studentId,
      subject,
    });

    if (!access) {
      return {
        questions: [],
        totalQuestions: 0,
        access: null,
      };
    }

    // ----------------------------------------
    // GET ALL SUBJECT QUESTIONS
    //
    // IMPORTANT:
    // We are NOT passing chapter here.
    // ----------------------------------------

    const questions = await QuestionRepository.findPracticeQuestions({
      subject,
      limit: safeLimit,
      skip: safeSkip,
      user,
    });

    // ----------------------------------------
    // GET TOTAL SUBJECT QUESTIONS
    // ----------------------------------------

    const totalQuestions =
      await QuestionRepository.countPracticeQuestions(subject, user);

    // ----------------------------------------
    // RETURN
    // ----------------------------------------

    return {
      questions,

      totalQuestions,

      access: {
        freeQuestionLimit: access.freeQuestionLimit,

        unlockedQuestions: access.unlockedQuestions,

        questionsAttempted: access.questionsAttempted,

        currentPack: access.currentPack,

        totalAmountPaid: access.totalAmountPaid,

        status: access.status,
      },
    };
  }

  // ==========================================
  // GET PRACTICE SUBJECT STATS
  //
  // Useful for frontend:
  //
  // Biology
  // Total: 600
  // Cell: 40
  // Biomolecules: 35
  // Genetics: 50
  // ...
  // ==========================================

  async getPracticeQuestionStats(subject) {
    const allowedSubjects = ["Biology", "Physics", "Chemistry", "Mathematics"];

    if (!allowedSubjects.includes(subject)) {
      throw new ApiError(400, "Invalid subject.");
    }

    const result = await QuestionRepository.getPracticeQuestionStats(subject);

    return (
      result[0] || {
        totalQuestions: 0,
        chapters: [],
      }
    );
  }

  // ==========================================
  // GET PYQ FULL PAPER STRUCTURE
  // ==========================================

  async getPYQFullPaperStructure() {
    return QuestionRepository.getPYQFullPaperStructure();
  }

  
}

export default new QuestionService();
