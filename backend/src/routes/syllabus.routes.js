import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";
import {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
  getChapters,
  getChapterById,
  createChapter,
  updateChapter,
  deleteChapter,
  getTopics,
  getTopicById,
  createTopic,
  updateTopic,
  deleteTopic,
} from "../controllers/syllabus.controller.js";
import {
  getStudentSyllabus,
  toggleTopicProgress,
} from "../controllers/studentSyllabus.controller.js";

const router = Router();

// ==========================================
// STUDENT SYLLABUS & PROGRESS ROUTES (Requires JWT)
// ==========================================
router.route("/student/syllabus").get(verifyJWT, getStudentSyllabus);
router.route("/student/syllabus/progress").post(verifyJWT, toggleTopicProgress);

// ==========================================
// ADMIN SYLLABUS CRUD ROUTES (Requires JWT + Admin)
// ==========================================

// Subjects
router
  .route("/subjects")
  .get(verifyJWT, getSubjects)
  .post(verifyJWT, adminMiddleware, createSubject);

router
  .route("/subjects/:id")
  .get(verifyJWT, getSubjectById)
  .put(verifyJWT, adminMiddleware, updateSubject)
  .delete(verifyJWT, adminMiddleware, deleteSubject);

// Chapters
router
  .route("/chapters")
  .get(verifyJWT, getChapters)
  .post(verifyJWT, adminMiddleware, createChapter);

router
  .route("/chapters/:id")
  .get(verifyJWT, getChapterById)
  .put(verifyJWT, adminMiddleware, updateChapter)
  .delete(verifyJWT, adminMiddleware, deleteChapter);

// Topics
router
  .route("/topics")
  .get(verifyJWT, getTopics)
  .post(verifyJWT, adminMiddleware, createTopic);

router
  .route("/topics/:id")
  .get(verifyJWT, getTopicById)
  .put(verifyJWT, adminMiddleware, updateTopic)
  .delete(verifyJWT, adminMiddleware, deleteTopic);

export default router;
