import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";
import { getCurrentAffairs, addCurrentAffairs } from "../controllers/upscCurrentAffairs.controller.js";

const router = Router();

router.route("/").get(getCurrentAffairs);
router.route("/admin/add").post(verifyJWT, adminMiddleware, addCurrentAffairs);

export default router;
