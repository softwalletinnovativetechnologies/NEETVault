import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  rescheduleTask,
  createNote,
  getNotes,
  updateNote,
  deleteNote,
  getPlannerSummary,
} from "../controllers/studyPlanner.controller.js";

const router = Router();

router.use(verifyJWT);

// Tasks
router.post("/tasks", createTask);
router.get("/tasks", getTasks);
router.patch("/tasks/:id", updateTask);
router.delete("/tasks/:id", deleteTask);
router.post("/tasks/:id/reschedule", rescheduleTask);

// Notes
router.post("/notes", createNote);
router.get("/notes", getNotes);
router.patch("/notes/:id", updateNote);
router.delete("/notes/:id", deleteNote);

// Summary & Weak Topics
router.get("/summary", getPlannerSummary);

export default router;
