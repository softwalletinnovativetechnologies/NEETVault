import { Router } from "express";
import {
  getUPSCQuiz,
  createUPSCMockTest,
  getSubjectPracticeCounts,
} from "../controllers/upscPractice.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.get("/quiz", getUPSCQuiz);
router.get("/subject-counts", getSubjectPracticeCounts);
router.post("/mock-test", createUPSCMockTest);

export default router;
