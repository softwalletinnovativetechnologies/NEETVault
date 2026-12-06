import { Router } from "express";
import {
  addUPSCQuestion,
  getUPSCQuestions,
} from "../controllers/upscQuestion.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.post("/add", addUPSCQuestion);
router.get("/", getUPSCQuestions);

export default router;
