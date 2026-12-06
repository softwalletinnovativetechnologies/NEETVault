import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";
import { evaluateUPSCAnswer, getEvaluationByAnswerId } from "../controllers/upscEvaluation.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/:answerId").get(getEvaluationByAnswerId);
router.route("/evaluate").post(adminMiddleware, evaluateUPSCAnswer);

export default router;
