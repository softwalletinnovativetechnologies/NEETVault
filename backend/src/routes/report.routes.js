import { Router } from "express";
import { getPlatformReports, exportReportCSV } from "../controllers/report.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/admin.middleware.js";

const router = Router();

router.use(verifyJWT, authorizeRoles("admin"));

router.route("/").get(getPlatformReports);
router.route("/export/csv").get(exportReportCSV);

export default router;
