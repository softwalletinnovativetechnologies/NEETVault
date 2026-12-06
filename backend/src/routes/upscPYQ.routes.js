import { Router } from "express";
import { getPYQs } from "../controllers/upscPYQ.controller.js";

const router = Router();

router.route("/").get(getPYQs);

export default router;
