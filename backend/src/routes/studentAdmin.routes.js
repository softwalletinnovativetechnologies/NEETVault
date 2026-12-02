import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";

import {
  getStudents,
  getStudentById,
  updateStudent,
  updateStudentStatus,
  deleteStudent,
  getStudentStats,
} from "../controllers/studentAdmin.controller.js";

const router = Router();

// =====================================================
// ADMIN STUDENT MANAGEMENT
// =====================================================

// Statistics
router.get("/stats", verifyJWT, adminMiddleware, getStudentStats);

// All students
router.get("/", verifyJWT, adminMiddleware, getStudents);

// Single student
router.get("/:id", verifyJWT, adminMiddleware, getStudentById);

// Update student
router.put("/:id", verifyJWT, adminMiddleware, updateStudent);

// Update status
router.patch("/:id/status", verifyJWT, adminMiddleware, updateStudentStatus);

// Delete
router.delete("/:id", verifyJWT, adminMiddleware, deleteStudent);

export default router;
