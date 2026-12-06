import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";
import { adminAddQuestion, adminUpdateSyllabus } from "../controllers/upscAdmin.controller.js";
import { seedEssaySyllabus } from "../controllers/upscEssaySeeder.controller.js";
import { seed100UPSCPrelimsQuestions } from "../controllers/upscPrelims100Seeder.controller.js";

const router = Router();

router.use(verifyJWT, adminMiddleware);

router.route("/questions").post(adminAddQuestion);
router.route("/syllabus").put(adminUpdateSyllabus);
router.route("/seed-essay-syllabus").post(seedEssaySyllabus);
router.route("/seed-prelims-100").post(seed100UPSCPrelimsQuestions);

export default router;
