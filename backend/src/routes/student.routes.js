import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validation.middleware.js";

import { studentProfileValidator } from "../validators/student.validator.js";

import {
  createProfile,
  getProfile,
  updateProfile,
} from "../controllers/student.controller.js";

const router = Router();

// Create Profile
router.post(
  "/profile",
  verifyJWT,
  studentProfileValidator,
  validate,
  createProfile,
);

// Get Profile
router.get("/profile", verifyJWT, getProfile);

// Update Profile
router.put("/profile", verifyJWT, updateProfile);

export default router;
