import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";

import {
  submitAttempt,
  getMyAttempts,
  getMyBookmarks,
  getMyAnalytics,
} from "../controllers/questionAttempt.controller.js";

const router = Router();

// ==========================================
// SUBMIT ANSWER
// ==========================================

router.post("/attempts", verifyJWT, submitAttempt);

// ==========================================
// MY ATTEMPTS
// ==========================================

router.get("/attempts", verifyJWT, getMyAttempts);

// ==========================================
// MY BOOKMARKS
// ==========================================

router.get("/bookmarks", verifyJWT, getMyBookmarks);

// ==========================================
// MY ANALYTICS
// ==========================================

router.get("/analytics", verifyJWT, getMyAnalytics);

export default router;
