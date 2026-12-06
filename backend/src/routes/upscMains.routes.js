import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";
import { seedMainsSyllabus } from "../controllers/upscMainsSeeder.controller.js";
import { getEvaluations, getEvaluationDetails } from "../controllers/upscMains.controller.js";

const router = Router();

router.route("/evaluations").get(verifyJWT, getEvaluations);
router.route("/evaluations/:answerId").get(verifyJWT, getEvaluationDetails);
router.route("/admin/seed-mains-syllabus").post(verifyJWT, adminMiddleware, seedMainsSyllabus);

export default router;
