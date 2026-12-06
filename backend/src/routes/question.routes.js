import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";

import {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  activateQuestion,
  deactivateQuestion,

  // PYQ
  getPYQs,
  getPYQSubjects,
  getPYQYears,
  getPYQChapters,
  getPYQFullPaper,
  getPYQFullPaperStructure,

  // Practice
  getPracticeChapters,
  getPracticeQuestions,
} from "../controllers/question.controller.js";

import {
  createPracticePaymentOrder,
  verifyPracticePayment,
  getPracticePaymentHistory,
} from "../controllers/practicePayment.controller.js";

import {
  submitAttempt,
  getMyAttempts,
  getMyBookmarks,
  removeBookmark,
  updateBookmark,
  getMyAnalytics,
} from "../controllers/questionAttempt.controller.js";

const router = Router();

/*
|--------------------------------------------------------------------------
| AUTHENTICATED STUDENT ROUTES
|--------------------------------------------------------------------------
| IMPORTANT:
| All fixed routes such as /attempts, /bookmarks, /analytics,
| /pyq and /practice MUST come before /:id.
|--------------------------------------------------------------------------
*/

// ==========================================
// QUESTION ATTEMPTS
// ==========================================

// Submit answer
router.post("/attempts", verifyJWT, submitAttempt);

// My attempts
router.get("/attempts", verifyJWT, getMyAttempts);

// My bookmarks
router.get("/bookmarks", verifyJWT, getMyBookmarks);

router.patch("/bookmarks/:questionId", verifyJWT, updateBookmark);

router.delete("/bookmarks/:questionId", verifyJWT, removeBookmark);

// My analytics
router.get("/analytics", verifyJWT, getMyAnalytics);

// ==========================================
// PYQ ROUTES
// ==========================================

// All PYQs
router.get("/pyq", verifyJWT, getPYQs);

// PYQ subjects
router.get("/pyq/subjects", verifyJWT, getPYQSubjects);

// PYQ years
router.get("/pyq/years", verifyJWT, getPYQYears);

// PYQ chapters
router.get("/pyq/chapters", verifyJWT, getPYQChapters);

// Full PYQ paper
router.get("/pyq/paper/:year", verifyJWT, getPYQFullPaper);

// ==========================================
// PRACTICE ROUTES
// ==========================================

// Practice chapters
router.get("/practice/chapters", verifyJWT, getPracticeChapters);

// Practice questions
router.get("/practice", verifyJWT, getPracticeQuestions);

// UPSC Prelims Practice
router.get("/upsc/prelims/practice", verifyJWT, getPracticeQuestions);

// ==========================================
// GENERAL QUESTIONS
// ==========================================

// All questions
router.get("/", verifyJWT, getQuestions);

// ==========================================
// ADMIN QUESTION MANAGEMENT
// ==========================================

// Create question
router.post("/", verifyJWT, adminMiddleware, createQuestion);

// Update question
router.put("/:id", verifyJWT, adminMiddleware, updateQuestion);

// Activate question
router.patch("/:id/activate", verifyJWT, adminMiddleware, activateQuestion);

// Deactivate question
router.patch("/:id/deactivate", verifyJWT, adminMiddleware, deactivateQuestion);

// ==========================================
// SINGLE QUESTION
// ==========================================
// IMPORTANT:
// This MUST remain near the bottom.
// Otherwise /attempts, /bookmarks, /analytics,
// /practice etc. can be interpreted as an ID.
router.get("/pyq/full-papers", verifyJWT, getPYQFullPaperStructure);

router.get("/:id", verifyJWT, getQuestionById);

// ======================================================
// PRACTICE PAYMENTS
// ======================================================

router.post(
  "/practice/payment/create-order",
  verifyJWT,
  createPracticePaymentOrder,
);

router.post("/practice/payment/verify", verifyJWT, verifyPracticePayment);

router.get("/practice/payment/history", verifyJWT, getPracticePaymentHistory);

export default router;
