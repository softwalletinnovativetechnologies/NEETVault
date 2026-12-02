import { Router } from "express";

import authRoutes from "./auth.routes.js";
import studentRoutes from "./student.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import questionRoutes from "./question.routes.js";
import questionImportRoutes from "./questionImport.routes.js";
import practicePricingRoutes from "./practicePricing.routes.js";
import studentAdminRoutes from "./studentAdmin.routes.js";
import analyticsAdminRoutes from "./analyticsAdmin.routes.js";
import examRoutes from "./exam.routes.js";
import studentExamRoutes from "./studentExam.routes.js";
import syllabusRoutes from "./syllabus.routes.js";
import mockTestRoutes from "./mockTest.routes.js";

const router = Router();

// ======================================================
// HEALTH CHECK
// ======================================================

router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API Running Successfully 🚀",
  });
});

// ======================================================
// AUTH
// ======================================================

router.use("/auth", authRoutes);

// ======================================================
// STUDENT
// ======================================================

router.use("/student", studentRoutes);

// ======================================================
// DASHBOARD
// ======================================================

router.use("/dashboard", dashboardRoutes);

// ======================================================
// QUESTION IMPORT
// ======================================================

router.use("/questions/import", questionImportRoutes);

// ======================================================
// QUESTIONS
// ======================================================

router.use("/questions", questionRoutes);

// ======================================================
// PRACTICE PRICING
// ======================================================

router.use("/practice-pricing", practicePricingRoutes);

router.use("/admin/students", studentAdminRoutes);

router.use("/analytics/admin", analyticsAdminRoutes);
router.use("/exams", examRoutes);
router.use("/student/exams", studentExamRoutes);
router.use("/", syllabusRoutes);
router.use("/mock-tests", mockTestRoutes);
export default router;
