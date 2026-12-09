import Notification from "../models/notification.model.js";
import StudentProfile from "../models/StudentProfile.model.js";
import Exam from "../models/Exam.model.js";
import ApiError from "../utils/ApiError.js";

class NotificationService {
  async getActiveExamContext(studentId) {
    const profile = await StudentProfile.findOne({ user: studentId }).populate("activeExam");
    if (!profile || !profile.activeExam) {
      const defaultExam = await Exam.findOne();
      if (!defaultExam) {
        return { examId: null, examCode: "NEET_UG" };
      }
      return { examId: defaultExam._id, examCode: defaultExam.code || "NEET_UG" };
    }
    return { examId: profile.activeExam._id, examCode: profile.activeExam.code || "NEET_UG" };
  }

  async getNotifications(studentId, query = {}) {
    const { examId } = await this.getActiveExamContext(studentId);
    const filter = { student: studentId };
    if (query.isRead !== undefined && query.isRead !== "") {
      filter.isRead = query.isRead === "true" || query.isRead === true;
    }
    if (query.type) {
      filter.type = query.type;
    }
    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(filter),
      Notification.countDocuments({ student: studentId, isRead: false }),
    ]);

    return {
      notifications,
      unreadCount,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async markAsRead(studentId, notificationId) {
    const notification = await Notification.findOne({ _id: notificationId, student: studentId });
    if (!notification) {
      throw new ApiError(404, "Notification not found or unauthorized.");
    }
    if (!notification.isRead) {
      notification.isRead = true;
      notification.readAt = new Date();
      await notification.save();
    }
    return notification;
  }

  async markAllAsRead(studentId) {
    await Notification.updateMany(
      { student: studentId, isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    );
    return { success: true, message: "All notifications marked as read." };
  }

  async deleteNotification(studentId, notificationId) {
    const notification = await Notification.findOneAndDelete({ _id: notificationId, student: studentId });
    if (!notification) {
      throw new ApiError(404, "Notification not found or unauthorized.");
    }
    return { success: true, id: notificationId };
  }

  async createNotification(data) {
    const { student, title, message, type, exam, examCode, relatedId, relatedModel, actionUrl } = data;
    if (!student || !title || !message) {
      throw new ApiError(400, "Student, title, and message are required for notification.");
    }
    const notification = await Notification.create({
      student,
      title,
      message,
      type: type || "SYSTEM",
      exam: exam || null,
      examCode: examCode || "NEET_UG",
      relatedId: relatedId || null,
      relatedModel: relatedModel || null,
      actionUrl: actionUrl || "",
    });
    return notification;
  }
}

export default new NotificationService();
