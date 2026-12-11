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
import upscSyllabusRoutes from "./upscSyllabus.routes.js";
import upscOptionalRoutes from "./upscOptional.routes.js";
import mockTestRoutes from "./mockTest.routes.js";
import upscAnswerRoutes from "./upscAnswer.routes.js";
import upscEvaluationRoutes from "./upscEvaluation.routes.js";
import upscAdminRoutes from "./upscAdmin.routes.js";
import upscAIRoutes from "./upscAI.routes.js";
import currentAffairsRoutes from "./currentAffairs.routes.js";
import upscQuestionRoutes from "./upscQuestion.routes.js";
import upscPracticeRoutes from "./upscPractice.routes.js";
import upscPrelimsRoutes from "./upscPrelims.routes.js";
import upscMainsRoutes from "./upscMains.routes.js";
import upscEssayRoutes from "./upscEssay.routes.js";
import upscAnswerWritingRoutes from "./upscAnswerWriting.routes.js";
import upscPYQRoutes from "./upscPYQ.routes.js";
import upscCurrentAffairsRoutes from "./upscCurrentAffairs.routes.js";
import upscDashboardRoutes from "./upscDashboard.routes.js";
import studyPlannerRoutes from "./studyPlanner.routes.js";
import notificationRoutes from "./notification.routes.js";
import aiAssistantRoutes from "./aiAssistant.routes.js";
import announcementRoutes from "./announcement.routes.js";
import activityRoutes from "./activity.routes.js";
import reportRoutes from "./report.routes.js";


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
router.use("/upsc", upscSyllabusRoutes);
router.use("/", upscOptionalRoutes);
router.use("/mock-tests", mockTestRoutes);
router.use("/upsc/answers", upscAnswerRoutes);
router.use("/upsc/evaluations", upscEvaluationRoutes);
router.use("/upsc/admin", upscAdminRoutes);
router.use("/upsc/ai", upscAIRoutes);
router.use("/current-affairs", currentAffairsRoutes);
router.use("/upsc/questions", upscQuestionRoutes);
router.use("/upsc/practice", upscPracticeRoutes);
router.use("/upsc/prelims", upscPrelimsRoutes);
router.use("/upsc/mains", upscMainsRoutes);
router.use("/upsc/mains/essay", upscEssayRoutes);
router.use("/upsc/mains/answer-writing", upscAnswerWritingRoutes);
router.use("/upsc/optional", upscOptionalRoutes);
router.use("/study-planner", studyPlannerRoutes);
router.use("/upsc/pyq", upscPYQRoutes);
router.use("/notifications", notificationRoutes);
router.use("/ai-assistant", aiAssistantRoutes);
router.use("/announcements", announcementRoutes);
router.use("/admin/activity-logs", activityRoutes);
router.use("/admin/reports", reportRoutes);


router.use("/upsc/admin", upscAdminRoutes);
router.use("/upsc/current-affairs", upscCurrentAffairsRoutes);
router.use("/upsc/dashboard", upscDashboardRoutes);
export default router;
