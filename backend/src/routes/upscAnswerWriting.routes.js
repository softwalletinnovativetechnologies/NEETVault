import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { submitAnswer, getAnswerHistory } from "../controllers/upscAnswerWriting.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/submit").post(submitAnswer);
router.route("/history").get(getAnswerHistory);

export default router;
