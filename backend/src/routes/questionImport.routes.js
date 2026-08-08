import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";

import upload from "../middlewares/upload.middleware.js";

import {
  previewQuestionImport,
  importQuestions,
} from "../controllers/questionImport.controller.js";

const router = Router();

// ==========================================
// PREVIEW EXCEL / CSV
// ==========================================

router.post(
  "/preview",
  verifyJWT,
  adminMiddleware,
  upload.single("file"),
  previewQuestionImport,
);

// ==========================================
// IMPORT QUESTIONS
// ==========================================

router.post("/import", verifyJWT, adminMiddleware, importQuestions);

export default router;
