import { Router } from "express";
import { enrollInExam, getEnrolledExams, setActiveExam } from "../controllers/studentExam.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/enroll").post(enrollInExam);
router.route("/enrolled").get(getEnrolledExams);
router.route("/set-active").post(setActiveExam);

export default router;
