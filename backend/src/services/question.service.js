import QuestionRepository from "../repositories/question.repository.js";
import ApiError from "../utils/ApiError.js";

import PracticeAccessService from "./practiceAccess.service.js";

class QuestionService {
  // ======================================
  // GET QUESTIONS
  // ======================================

  async getQuestions(filters = {}) {
    return QuestionRepository.findAll(filters);
  }

  // ======================================
  // GET QUESTION BY ID
  // ======================================

  async getQuestionById(questionId) {
    const question = await QuestionRepository.findById(questionId);

    if (!question) {
      throw new ApiError(404, "Question not found.");
    }

    return question;
  }

  // ======================================
  // GET SUBJECT QUESTIONS
  // ======================================

  async getSubjectQuestions(subject) {
    const allowedSubjects = ["Biology", "Physics", "Chemistry"];

    if (!allowedSubjects.includes(subject)) {
      throw new ApiError(400, "Invalid subject.");
    }

    return QuestionRepository.findBySubject(subject);
  }

  // ======================================
  // GET CHAPTER QUESTIONS
  // ======================================

  async getChapterQuestions(subject, chapter) {
    if (!subject || !chapter) {
      throw new ApiError(400, "Subject and chapter are required.");
    }

    return QuestionRepository.findByChapter(subject, chapter);
  }

  // ======================================
  // GET PRACTICE CHAPTERS
  // ======================================

  async getPracticeChapters(subject) {
    const allowedSubjects = ["Biology", "Physics", "Chemistry"];

    if (!allowedSubjects.includes(subject)) {
      throw new ApiError(400, "Invalid subject.");
    }

    return QuestionRepository.findPracticeChapters(subject);
  }

  // ======================================
  // GET PRACTICE QUESTIONS
  // ======================================

  async getPracticeQuestions({ studentId, subject, chapter, limit = 20 }) {
    const allowedSubjects = ["Biology", "Physics", "Chemistry"];

    if (!allowedSubjects.includes(subject)) {
      throw new ApiError(400, "Invalid subject.");
    }

    if (!chapter?.trim()) {
      throw new ApiError(400, "Chapter is required.");
    }

    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 50);

    const access = await PracticeAccessService.getOrCreateAccess({
      studentId,
      subject,
      chapter,
    });

    if (!access.canPractice) {
      return {
        questions: [],
        access,
      };
    }

    const availableQuestions = await QuestionRepository.findPracticeQuestions({
      subject,
      chapter,
      limit: safeLimit,
    });

    return {
      questions: availableQuestions,
      access,
    };
  }

  // ======================================
  // GET PYQ FULL PAPER STRUCTURE
  // ======================================

  async getPYQFullPaperStructure() {
    return QuestionRepository.getPYQFullPaperStructure();
  }
}

export default new QuestionService();
