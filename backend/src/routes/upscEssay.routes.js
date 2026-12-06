import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { getEssaySyllabus, getEssayTopics, submitEssay, getEssaySubmissions } from "../controllers/upscEssay.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/syllabus").get(getEssaySyllabus);
router.route("/topics").get(getEssayTopics);
router.route("/submit").post(submitEssay);
router.route("/submissions").get(getEssaySubmissions);

export default router;
