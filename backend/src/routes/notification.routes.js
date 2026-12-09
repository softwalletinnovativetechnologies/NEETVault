import express from "express";
import {
  getStudentNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteStudentNotification,
  adminBroadcastAnnouncement,
} from "../controllers/notification.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/admin.middleware.js";

const router = express.Router();

router.use(verifyJWT);

router.route("/").get(getStudentNotifications);
router.route("/read-all").patch(markAllNotificationsRead);
router.route("/:id/read").patch(markNotificationRead);
router.route("/:id").delete(deleteStudentNotification);

router.route("/admin/broadcast").post(authorizeRoles("admin"), adminBroadcastAnnouncement);

export default router;
