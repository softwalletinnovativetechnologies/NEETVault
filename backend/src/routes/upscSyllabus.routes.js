import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";
import { seedUPSCSyllabus } from "../controllers/upscSyllabusSeeder.controller.js";
import { seedUPSCPrelimsGS1Comprehensive } from "../controllers/upscPrelimsGS1Seeder.controller.js";
import { seedMainsGS3Comprehensive } from "../controllers/upscMainsGS3Seeder.controller.js";
import { seedGS4Syllabus } from "../controllers/upscMainsGS4Seeder.controller.js";
import { seedGS1Syllabus } from "../controllers/upscMainsGS1Seeder.controller.js";
import { getUPSCSyllabus } from "../controllers/upscSyllabus.controller.js";

const router = Router();

router.route("/syllabus").get(getUPSCSyllabus);
router.route("/admin/seed-syllabus").post(verifyJWT, adminMiddleware, seedUPSCSyllabus);
router.route("/admin/seed-prelims-gs1").post(verifyJWT, adminMiddleware, seedUPSCPrelimsGS1Comprehensive);
router.route("/admin/seed-mains-gs1").post(verifyJWT, adminMiddleware, seedGS1Syllabus);
router.route("/admin/seed-mains-gs3").post(verifyJWT, adminMiddleware, seedMainsGS3Comprehensive);
router.route("/admin/seed-mains-gs4").post(verifyJWT, adminMiddleware, seedGS4Syllabus);

export default router;
