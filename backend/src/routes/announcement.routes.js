import { Router } from "express";
import {
  getAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from "../controllers/announcement.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/admin.middleware.js";

const router = Router();

router.route("/").get(verifyJWT, getAnnouncements);
router.route("/:id").get(verifyJWT, getAnnouncementById);

router.route("/").post(verifyJWT, authorizeRoles("admin"), createAnnouncement);
router.route("/:id").put(verifyJWT, authorizeRoles("admin"), updateAnnouncement);
router.route("/:id").delete(verifyJWT, authorizeRoles("admin"), deleteAnnouncement);

export default router;
