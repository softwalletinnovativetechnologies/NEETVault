import express from "express";
import {
  getCurrentAffairs,
  getCurrentAffairsByIdOrSlug,
  getMonthlyArchives,
  getCategories,
  createCurrentAffairs,
} from "../controllers/currentAffairs.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/admin.middleware.js";

const router = express.Router();

router.route("/categories").get(getCategories);
router.route("/archives").get(getMonthlyArchives);
router.route("/").get(getCurrentAffairs);
router.route("/:idOrSlug").get(getCurrentAffairsByIdOrSlug);
router.route("/").post(verifyJWT, authorizeRoles("admin"), createCurrentAffairs);

export default router;
