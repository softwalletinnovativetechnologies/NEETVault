import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { getUPSCDashboard } from "../controllers/upscDashboard.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/").get(getUPSCDashboard);

export default router;
