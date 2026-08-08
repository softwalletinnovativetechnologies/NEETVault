import api from "./api";

const questionService = {
  // =========================================================
  // GENERAL QUESTIONS
  // =========================================================

  getQuestions: async (params = {}) => {
    const response = await api.get("/questions", {
      params,
    });

    return response.data;
  },

  // =========================================================
  // SINGLE QUESTION
  // =========================================================

  getQuestion: async (id) => {
    const response = await api.get(`/questions/${id}`);

    return response.data;
  },

  // =========================================================
  // PRACTICE CHAPTERS
  // =========================================================

  getPracticeChapters: async (subject) => {
    const response = await api.get("/questions/practice/chapters", {
      params: {
        subject,
      },
    });

    return response.data;
  },

  // =========================================================
  // PRACTICE QUESTIONS
  // =========================================================

  getPracticeQuestions: async ({ subject, chapter, limit = 20 } = {}) => {
    const response = await api.get("/questions/practice", {
      params: {
        subject,
        chapter,
        limit,
      },
    });

    return response.data;
  },

  // =========================================================
  // PYQs
  // =========================================================

  getPYQs: async (params = {}) => {
    const response = await api.get("/questions/pyq", {
      params,
    });

    return response.data;
  },

  // =========================================================
  // PYQ SUBJECTS
  // =========================================================

  getPYQSubjects: async () => {
    const response = await api.get("/questions/pyq/subjects");

    return response.data;
  },

  // =========================================================
  // PYQ YEARS
  // =========================================================

  getPYQYears: async () => {
    const response = await api.get("/questions/pyq/years");

    return response.data;
  },

  // =========================================================
  // PYQ CHAPTERS
  // =========================================================

  getPYQChapters: async (params = {}) => {
    const response = await api.get("/questions/pyq/chapters", {
      params,
    });

    return response.data;
  },

  // =========================================================
  // FULL PYQ PAPER
  // =========================================================

  getPYQFullPaper: async (year) => {
    const response = await api.get(`/questions/pyq/paper/${year}`);

    return response.data;
  },

  // =========================================================
  // PYQ FULL PAPER STRUCTURE
  // =========================================================
  // Used by Admin -> Full Papers
  // Groups PYQs dynamically by:
  // Year -> Subject -> Questions
  // =========================================================

  getPYQFullPaperStructure: async () => {
    const response = await api.get("/questions/pyq/full-papers");

    return response.data;
  },

  // =========================================================
  // QUESTION ATTEMPTS
  // =========================================================

  submitAttempt: async (attemptData) => {
    const response = await api.post("/questions/attempts", attemptData);

    return response.data;
  },

  // =========================================================
  // MY ATTEMPTS
  // =========================================================

  getMyAttempts: async () => {
    const response = await api.get("/questions/attempts");

    return response.data;
  },

  // =========================================================
  // MY BOOKMARKS
  // =========================================================

  getMyBookmarks: async () => {
    const response = await api.get("/questions/bookmarks");

    return response.data;
  },

  // =========================================================
  // UPDATE BOOKMARK
  // =========================================================

  updateBookmark: async (questionId, isBookmarked) => {
    const response = await api.patch(`/questions/bookmarks/${questionId}`, {
      isBookmarked,
    });

    return response.data;
  },

  // =========================================================
  // REMOVE BOOKMARK
  // =========================================================

  removeBookmark: async (questionId) => {
    const response = await api.delete(`/questions/bookmarks/${questionId}`);

    return response.data;
  },

  // =========================================================
  // ADMIN - CREATE QUESTION
  // =========================================================

  createQuestion: async (questionData) => {
    const response = await api.post("/questions", questionData);

    return response.data;
  },

  // =========================================================
  // ADMIN - UPDATE QUESTION
  // =========================================================

  updateQuestion: async (id, questionData) => {
    const response = await api.put(`/questions/${id}`, questionData);

    return response.data;
  },

  // =========================================================
  // ADMIN - ACTIVATE QUESTION
  // =========================================================

  activateQuestion: async (id) => {
    const response = await api.patch(`/questions/${id}/activate`);

    return response.data;
  },

  // =========================================================
  // ADMIN - DEACTIVATE QUESTION
  // =========================================================

  deactivateQuestion: async (id) => {
    const response = await api.patch(`/questions/${id}/deactivate`);

    return response.data;
  },

  // =========================================================
  // ADMIN - PREVIEW IMPORT
  // =========================================================

  previewImport: async (file) => {
    const formData = new FormData();

    formData.append("file", file);

    const response = await api.post("/questions/import/preview", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  },

  // =========================================================
  // ADMIN - IMPORT QUESTIONS
  // =========================================================

  importQuestions: async (questions) => {
    const response = await api.post("/questions/import", {
      questions,
    });

    return response.data;
  },
};

export default questionService;
