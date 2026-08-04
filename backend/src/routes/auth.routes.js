import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";
import {
  register,
  login,
  getProfile,
  logout,
} from "../controllers/auth.controller.js";
import validate from "../middlewares/validation.middleware.js";

import { registerValidator } from "../validators/auth.validator.js";

const router = Router();

router.post("/register", registerValidator, validate, register);

router.post("/login", login);

router.get("/me", verifyJWT, getProfile);

router.post("/logout", verifyJWT, logout);

export default router;
