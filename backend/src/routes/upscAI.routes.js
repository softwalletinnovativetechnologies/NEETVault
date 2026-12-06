import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { requestAIFeedback } from "../controllers/upscAI.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/generate-feedback").post(requestAIFeedback);

export default router;
