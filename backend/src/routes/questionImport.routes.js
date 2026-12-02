import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";
import upload from "../middlewares/upload.middleware.js";

import {
  previewQuestionImport,
  importQuestions,
} from "../controllers/questionImport.controller.js";

const router = Router();

// ======================================================
// PREVIEW IMPORT
// Excel only
// PDF only
// Excel + PDF
// ======================================================

router.post(
  "/preview",
  verifyJWT,
  adminMiddleware,
  upload.fields([
    {
      name: "file",
      maxCount: 1,
    },
    {
      name: "pdf",
      maxCount: 1,
    },
  ]),
  previewQuestionImport,
);

// ======================================================
// FINAL IMPORT
// ======================================================

router.post("/", verifyJWT, adminMiddleware, importQuestions);

export default router;
