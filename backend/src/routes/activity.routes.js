import { Router } from "express";
import { getActivityLogs } from "../controllers/activity.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/admin.middleware.js";

const router = Router();

router.use(verifyJWT, authorizeRoles("admin"));

router.route("/").get(getActivityLogs);

export default router;
