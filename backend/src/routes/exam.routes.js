import { Router } from "express";
import { getAllExams } from "../controllers/exam.controller.js";

const router = Router();

router.route("/").get(getAllExams);

export default router;
