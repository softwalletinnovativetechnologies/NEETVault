import NotificationService from "../services/notification.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import User from "../models/User.model.js";

export const getStudentNotifications = asyncHandler(async (req, res) => {
  const result = await NotificationService.getNotifications(req.user._id, req.query);
  return res.status(200).json(new ApiResponse(200, "Notifications fetched successfully.", result));
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const notification = await NotificationService.markAsRead(req.user._id, id);
  return res.status(200).json(new ApiResponse(200, "Notification marked as read.", notification));
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await NotificationService.markAllAsRead(req.user._id);
  return res.status(200).json(new ApiResponse(200, "All notifications marked as read.", result));
});

export const deleteStudentNotification = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await NotificationService.deleteNotification(req.user._id, id);
  return res.status(200).json(new ApiResponse(200, "Notification deleted successfully.", result));
});

export const adminBroadcastAnnouncement = asyncHandler(async (req, res) => {
  const { title, message, examCode, type } = req.body;
  if (!title || !message) {
    return res.status(400).json(new ApiResponse(400, "Title and message are required."));
  }

  const query = examCode && examCode !== "ALL" ? { role: "student" } : { role: "student" };
  const students = await User.find(query);

  let createdCount = 0;
  for (const st of students) {
    await NotificationService.createNotification({
      student: st._id,
      title,
      message,
      type: type || "ANNOUNCEMENT",
      examCode: examCode || "NEET_UG",
      actionUrl: "/dashboard",
    });
    createdCount++;
  }

  return res.status(200).json(
    new ApiResponse(200, `Announcement broadcasted successfully to ${createdCount} students.`, { createdCount })
  );
});
