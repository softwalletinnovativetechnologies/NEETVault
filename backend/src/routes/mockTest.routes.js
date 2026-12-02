import { Router } from "express";
import {
  createMockTest,
  getAllMockTests,
  startTest,
  submitTest,
  getTestResult,
  getTestResultById,
  getAllTestAttempts,
  updateMockTest,
  deleteMockTest,
} from "../controllers/mockTest.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/admin.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/").get(getAllMockTests);
router.route("/create").post(authorizeRoles("admin"), createMockTest);
router.route("/:mockTestId").put(authorizeRoles("admin"), updateMockTest);
router.route("/:mockTestId").delete(authorizeRoles("admin"), deleteMockTest);
router.route("/:mockTestId/start").post(startTest);
router.route("/:mockTestId/submit").post(submitTest);
router.route("/:mockTestId/result").get(getTestResult);
router.route("/attempts/:attemptId").get(getTestResultById);
router.route("/attempts").get(authorizeRoles("admin"), getAllTestAttempts);

export default router;
