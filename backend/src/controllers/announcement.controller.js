import Announcement from "../models/announcement.model.js";
import User from "../models/User.model.js";
import NotificationService from "../services/notification.service.js";
import ActivityLogService from "../services/activityLog.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

export const getAnnouncements = asyncHandler(async (req, res) => {
  const { examCode, targetAudience, isActive, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (examCode && examCode !== "ALL") {
    filter.examCode = { $in: [examCode, "ALL"] };
  }
  if (targetAudience) {
    filter.targetAudience = targetAudience;
  }
  if (req.user && req.user.role !== "admin") {
    filter.isActive = true;
  } else if (isActive !== undefined) {
    filter.isActive = isActive === "true" || isActive === true;
  }

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const [announcements, total] = await Promise.all([
    Announcement.find(filter)
      .populate("createdBy", "fullName email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Announcement.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(200, "Announcements fetched successfully.", {
      announcements,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    })
  );
});

export const getAnnouncementById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const announcement = await Announcement.findById(id).populate("createdBy", "fullName email");
  if (!announcement) {
    throw new ApiError(404, "Announcement not found.");
  }
  return res.status(200).json(new ApiResponse(200, "Announcement fetched successfully.", announcement));
});

export const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, content, examCode, targetAudience, isActive } = req.body;
  if (!title || !content) {
    throw new ApiError(400, "Title and content are required.");
  }

  const announcement = await Announcement.create({
    title,
    content,
    examCode: examCode || "ALL",
    targetAudience: targetAudience || "student",
    isActive: isActive !== undefined ? isActive : true,
    createdBy: req.user._id,
  });

  // Event-triggered notifications to students
  const userQuery = examCode && examCode !== "ALL" ? { role: "student" } : { role: "student" };
  const students = await User.find(userQuery);
  for (const st of students) {
    await NotificationService.createNotification({
      student: st._id,
      title: `New Announcement: ${title}`,
      message: content.substring(0, 150) + (content.length > 150 ? "..." : ""),
      type: "ANNOUNCEMENT",
      examCode: examCode || "NEET_UG",
      actionUrl: "/dashboard",
    });
  }

  await ActivityLogService.logActivity({
    user: req.user._id,
    activityType: "ANNOUNCEMENT_CREATED",
    description: `Created announcement: ${title}`,
    metadata: { announcementId: announcement._id },
    ipAddress: req.ip,
  });

  return res.status(201).json(new ApiResponse(201, "Announcement created successfully and broadcasted.", announcement));
});

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, content, examCode, targetAudience, isActive } = req.body;

  const announcement = await Announcement.findById(id);
  if (!announcement) {
    throw new ApiError(404, "Announcement not found.");
  }

  if (title) announcement.title = title;
  if (content) announcement.content = content;
  if (examCode) announcement.examCode = examCode;
  if (targetAudience) announcement.targetAudience = targetAudience;
  if (isActive !== undefined) announcement.isActive = isActive;

  await announcement.save();

  await ActivityLogService.logActivity({
    user: req.user._id,
    activityType: "ANNOUNCEMENT_UPDATED",
    description: `Updated announcement: ${announcement.title}`,
    metadata: { announcementId: announcement._id },
    ipAddress: req.ip,
  });

  return res.status(200).json(new ApiResponse(200, "Announcement updated successfully.", announcement));
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const announcement = await Announcement.findByIdAndDelete(id);
  if (!announcement) {
    throw new ApiError(404, "Announcement not found.");
  }

  await ActivityLogService.logActivity({
    user: req.user._id,
    activityType: "ANNOUNCEMENT_DELETED",
    description: `Deleted announcement ID: ${id}`,
    metadata: { announcementId: id },
    ipAddress: req.ip,
  });

  return res.status(200).json(new ApiResponse(200, "Announcement deleted successfully.", { id }));
});
