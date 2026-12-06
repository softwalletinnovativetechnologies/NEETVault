import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import {
  submitUPSCAnswer,
  getMyUPSCAnswers,
} from "../controllers/upscAnswer.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/submit").post(submitUPSCAnswer);
router.route("/my-answers").get(getMyUPSCAnswers);

export default router;
