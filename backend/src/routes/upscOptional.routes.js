import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";
import { seedOptionalSubjects, getOptionalSubjects } from "../controllers/upscOptional.controller.js";

const router = Router();

router.route("/").get(getOptionalSubjects);
router.route("/admin/seed-optional").post(seedOptionalSubjects);

export default router;
