import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";

import { getDashboard } from "../controllers/dashboard.controller.js";

import { getAdminDashboard } from "../controllers/adminDashboard.controller.js";

const router = Router();

// =====================================================
// STUDENT DASHBOARD
// GET /dashboard
// =====================================================

router.get("/", verifyJWT, getDashboard);

// =====================================================
// ADMIN DASHBOARD
// GET /dashboard/admin
// =====================================================

router.get("/admin", verifyJWT, adminMiddleware, getAdminDashboard);

export default router;
