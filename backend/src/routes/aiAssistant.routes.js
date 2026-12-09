import express from "express";
import { getAIInsights, askAITutor } from "../controllers/aiAssistant.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(verifyJWT);

router.route("/insights").get(getAIInsights);
router.route("/tutor").post(askAITutor);

export default router;
