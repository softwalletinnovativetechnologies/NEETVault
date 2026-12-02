import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";

import {
  getPracticePacks,
  getPracticePackById,
  createPracticePack,
  updatePracticePack,
  activatePracticePack,
  deactivatePracticePack,
  deletePracticePack,
} from "../controllers/practicePricing.controller.js";

const router = Router();

router.get("/", verifyJWT, adminMiddleware, getPracticePacks);

router.get("/:id", verifyJWT, adminMiddleware, getPracticePackById);

router.post("/", verifyJWT, adminMiddleware, createPracticePack);

router.put("/:id", verifyJWT, adminMiddleware, updatePracticePack);

router.patch("/:id/activate", verifyJWT, adminMiddleware, activatePracticePack);

router.patch(
  "/:id/deactivate",
  verifyJWT,
  adminMiddleware,
  deactivatePracticePack,
);

router.delete("/:id", verifyJWT, adminMiddleware, deletePracticePack);

export default router;
