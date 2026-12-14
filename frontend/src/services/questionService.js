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
  // SUBJECT-WISE PRACTICE
  //
  // chapter is OPTIONAL.
  //
  // Example:
  // Biology  -> all Biology practice questions
  // Physics  -> all Physics practice questions
  // Chemistry -> all Chemistry practice questions
  //
  // Question chapter will still come from backend
  // inside every question object.
  // =========================================================

  getPracticeQuestions: async ({
    subject,
    chapter = "",
    limit = 600,
    skip = 0,
  } = {}) => {
    const response = await api.get("/questions/practice", {
      params: {
        subject,
        ...(chapter ? { chapter } : {}),
        limit,
        skip,
      },
    });

    return response.data;
  },

  // =========================================================
  // PRACTICE QUESTION STATS
  // =========================================================

  getPracticeQuestionStats: async (subject) => {
    const response = await api.get("/questions/practice/stats", {
      params: {
        subject,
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

  getPYQSubjects: async (params = {}) => {
    const response = await api.get("/questions/pyq/subjects", {
      params,
    });

    return response.data;
  },

  // =========================================================
  // PYQ YEARS
  // =========================================================

  getPYQYears: async (params = {}) => {
    const response = await api.get("/questions/pyq/years", {
      params,
    });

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
  // MY ANALYTICS
  // =========================================================

  getMyAnalytics: async () => {
    const response = await api.get("/questions/analytics");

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

  previewImport: async (excelFile = null, pdfFile = null) => {
    const formData = new FormData();

    if (excelFile) {
      formData.append("file", excelFile);
    }

    if (pdfFile) {
      formData.append("pdf", pdfFile);
    }

    const response = await api.post("/questions/import/preview", formData);

    return response.data;
  },

  // =========================================================
  // ADMIN - IMPORT QUESTIONS
  // =========================================================

  importQuestions: async (questions, metadata = {}) => {
    const response = await api.post("/questions/import", {
      questions,

      sourceType: metadata.sourceType || "EXCEL",

      sourcePdf: metadata.sourcePdf || "",
    });

    return response.data;
  },

  // =========================================================
  // PRACTICE PAYMENT
  // CREATE ORDER
  // =========================================================

  createPracticePaymentOrder: async ({ subject, packNumber }) => {
    const response = await api.post(
      "/questions/practice/payment/create-order",
      {
        subject,
        packNumber,
      },
    );

    return response.data;
  },

  // =========================================================
  // PRACTICE PAYMENT
  // VERIFY PAYMENT
  // =========================================================

  verifyPracticePayment: async ({
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  }) => {
    const response = await api.post("/questions/practice/payment/verify", {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    return response.data;
  },

  // =========================================================
  // PRACTICE PAYMENT HISTORY
  // =========================================================

  getPracticePaymentHistory: async () => {
    const response = await api.get("/questions/practice/payment/history");

    return response.data;
  },
};

export default questionService;
