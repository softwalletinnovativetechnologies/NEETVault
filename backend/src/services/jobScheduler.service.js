import NotificationService from "../services/notification.service.js";
import StudyTask from "../models/studyTask.model.js";
import MockTest from "../models/MockTest.model.js";
import User from "../models/User.model.js";

class JobSchedulerService {
  constructor() {
    this.isRunning = false;
    this.intervalId = null;
  }

  startScheduler(intervalMinutes = 60) {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log(`[JobScheduler] Background reminder & notification job scheduler started (interval: ${intervalMinutes} mins).`);

    // Run once on startup (after 10 seconds)
    setTimeout(() => {
      this.executeScheduledJobs().catch(err => console.error("[JobScheduler] Initial run error:", err));
    }, 10000);

    // Run periodically
    this.intervalId = setInterval(() => {
      this.executeScheduledJobs().catch(err => console.error("[JobScheduler] Periodic run error:", err));
    }, intervalMinutes * 60 * 1000);
  }

  stopScheduler() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log("[JobScheduler] Background job scheduler stopped.");
  }

  async executeScheduledJobs() {
    console.log("[JobScheduler] Executing scheduled jobs & reminders check...");
    try {
      await this.checkStudyReminders();
      await this.checkMockTestReminders();
      console.log("[JobScheduler] Scheduled jobs executed successfully.");
    } catch (error) {
      console.error("[JobScheduler] Error executing scheduled jobs (safe retry handling):", error.message);
    }
  }

  async checkStudyReminders() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Find pending tasks for today
    const tasks = await StudyTask.find({
      status: "PENDING",
      plannedDate: { $gte: today, $lt: tomorrow },
    });

    for (const task of tasks) {
      // Check if reminder notification already exists for this task today
      const existing = await NotificationService.getNotifications(task.student, { type: "REMINDER" });
      const alreadyNotified = existing.notifications.some(
        n => n.relatedId && n.relatedId.toString() === task._id.toString()
      );

      if (!alreadyNotified) {
        await NotificationService.createNotification({
          student: task.student,
          title: `Study Reminder: ${task.subject}`,
          message: `You have a scheduled task "${task.title}" today at ${task.startTime || "09:00"}. Get started!`,
          type: "REMINDER",
          exam: task.exam,
          examCode: task.examCode || "NEET_UG",
          relatedId: task._id,
          relatedModel: "StudyTask",
          actionUrl: "/study-planner",
        });
      }
    }
  }

  async checkMockTestReminders() {
    const now = new Date();
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // Find active mock tests scheduled around now or upcoming
    const mockTests = await MockTest.find({
      isActive: true,
      startDate: { $gte: now, $lte: in24Hours },
    });

    if (mockTests.length === 0) return;

    const students = await User.find({ role: "student" });

    for (const test of mockTests) {
      for (const st of students) {
        // Check if test reminder already exists
        const existing = await NotificationService.getNotifications(st._id, { type: "TEST_REMINDER" });
        const alreadyNotified = existing.notifications.some(
          n => n.relatedId && n.relatedId.toString() === test._id.toString()
        );

        if (!alreadyNotified) {
          await NotificationService.createNotification({
            student: st._id,
            title: `Upcoming Mock Test: ${test.title}`,
            message: `Mock test "${test.title}" is scheduled soon. Prepare and test your readiness!`,
            type: "TEST_REMINDER",
            exam: test.exam,
            examCode: test.examCode || "NEET_UG",
            relatedId: test._id,
            relatedModel: "MockTest",
            actionUrl: "/mock-tests",
          });
        }
      }
    }
  }
}

export default new JobSchedulerService();
