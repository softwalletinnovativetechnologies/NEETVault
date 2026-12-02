import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";

import {
  getAdminAnalytics,
  getAdminOverview,
} from "../controllers/analyticsAdmin.controller.js";

const router = Router();

router.get("/", verifyJWT, adminMiddleware, getAdminAnalytics);

router.get("/overview", verifyJWT, adminMiddleware, getAdminOverview);

export default router;
