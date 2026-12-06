import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { getUPSCQuestions } from "../controllers/upscPrelims.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/practice").get(getUPSCQuestions);

export default router;
