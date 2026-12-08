import StudyTask from "../models/studyTask.model.js";
import StudyNote from "../models/studyNote.model.js";
import StudentProfile from "../models/StudentProfile.model.js";
import QuestionAttempt from "../models/questionAttempt.model.js";
import Exam from "../models/Exam.model.js";
import ApiError from "../utils/ApiError.js";

class StudyPlannerService {
  async getActiveExamContext(studentId) {
    const profile = await StudentProfile.findOne({ user: studentId }).populate("activeExam");
    if (!profile || !profile.activeExam) {
      const defaultExam = await Exam.findOne();
      if (!defaultExam) {
        throw new ApiError(404, "No examination configuration found in system.");
      }
      return { examId: defaultExam._id, examCode: defaultExam.code || "NEET_UG" };
    }
    return { examId: profile.activeExam._id, examCode: profile.activeExam.code || "NEET_UG" };
  }

  async createTask(studentId, taskData) {
    const { examId, examCode } = await this.getActiveExamContext(studentId);
    const { title, description, planType, subject, topic, plannedDate, startTime, durationMinutes, priority } = taskData;
    if (!title || !subject || !topic || !plannedDate) {
      throw new ApiError(400, "Title, subject, topic, and plannedDate are required.");
    }
    return await StudyTask.create({
      student: studentId,
      exam: examId,
      examCode,
      title,
      description: description || "",
      planType: planType || "DAILY",
      subject,
      topic,
      plannedDate: new Date(plannedDate),
      startTime: startTime || "09:00",
      durationMinutes: durationMinutes ? Number(durationMinutes) : 60,
      priority: priority || "MEDIUM",
      status: "PENDING",
    });
  }

  async getTasks(studentId, query = {}) {
    const { examId } = await this.getActiveExamContext(studentId);
    const filter = { student: studentId, exam: examId };
    if (query.status) filter.status = query.status;
    if (query.planType) filter.planType = query.planType;
    if (query.subject) filter.subject = query.subject;
    return await StudyTask.find(filter).sort({ plannedDate: 1, startTime: 1 });
  }

  async updateTask(studentId, taskId, updateData) {
    const task = await StudyTask.findOne({ _id: taskId, student: studentId });
    if (!task) throw new ApiError(404, "Study task not found or unauthorized.");
    const allowedFields = ["title", "description", "planType", "subject", "topic", "plannedDate", "startTime", "durationMinutes", "priority", "status", "actualDurationMinutes"];
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        if (field === "plannedDate") task.plannedDate = new Date(updateData[field]);
        else task[field] = updateData[field];
      }
    }
    if (updateData.status === "COMPLETED" && task.status !== "COMPLETED") {
      task.completedAt = new Date();
      if (!task.actualDurationMinutes) task.actualDurationMinutes = task.durationMinutes;
    } else if (updateData.status && updateData.status !== "COMPLETED") {
      task.completedAt = null;
    }
    await task.save();
    return task;
  }
  async createNote(studentId, noteData) {
    const { examId, examCode } = await this.getActiveExamContext(studentId);
    const { title, subject, topic, content, tags } = noteData;
    if (!title || !subject || !topic || !content) {
      throw new ApiError(400, "Title, subject, topic, and content are required.");
    }
    return await StudyNote.create({
      student: studentId,
      exam: examId,
      examCode,
      title,
      subject,
      topic,
      content,
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(",").map(t => t.trim()) : []),
    });
  }

  async getNotes(studentId, query = {}) {
    const { examId } = await this.getActiveExamContext(studentId);
    const filter = { student: studentId, exam: examId };
    if (query.subject) filter.subject = query.subject;
    if (query.search) {
      const regex = new RegExp(query.search, "i");
      filter.$or = [{ title: regex }, { content: regex }, { topic: regex }];
    }
    return await StudyNote.find(filter).sort({ updatedAt: -1 });
  }

  async updateNote(studentId, noteId, updateData) {
    const note = await StudyNote.findOne({ _id: noteId, student: studentId });
    if (!note) throw new ApiError(404, "Study note not found or unauthorized.");
    const { title, subject, topic, content, tags } = updateData;
    if (title) note.title = title;
    if (subject) note.subject = subject;
    if (topic) note.topic = topic;
    if (content) note.content = content;
    if (tags !== undefined) {
      note.tags = Array.isArray(tags) ? tags : (tags ? tags.split(",").map(t => t.trim()) : []);
    }
    await note.save();
    return note;
  }

  async deleteNote(studentId, noteId) {
    const note = await StudyNote.findOneAndDelete({ _id: noteId, student: studentId });
    if (!note) throw new ApiError(404, "Study note not found or unauthorized.");
    return { success: true, id: noteId };
  }


  async deleteTask(studentId, taskId) {
    const task = await StudyTask.findOneAndDelete({ _id: taskId, student: studentId });
    if (!task) throw new ApiError(404, "Study task not found or unauthorized.");
    return { success: true, id: taskId };
  }

  async rescheduleTask(studentId, taskId, { newDate, newStartTime }) {
    const task = await StudyTask.findOne({ _id: taskId, student: studentId });
    if (!task) throw new ApiError(404, "Study task not found or unauthorized.");
    if (newDate) task.plannedDate = new Date(newDate);
    if (newStartTime) task.startTime = newStartTime;
    if (task.status === "COMPLETED") {
      task.status = "PENDING";
      task.completedAt = null;
    }
    await task.save();
    return task;
  }
  async getPlannerSummary(studentId) {
    const { examId, examCode } = await this.getActiveExamContext(studentId);
    const tasks = await StudyTask.find({ student: studentId, exam: examId });
    let totalPlannedHours = 0;
    let actualStudyHours = 0;
    let completedTasksCount = 0;
    let pendingTasksCount = 0;

    tasks.forEach((t) => {
      totalPlannedHours += (t.durationMinutes || 60) / 60;
      if (t.status === "COMPLETED") {
        completedTasksCount++;
        actualStudyHours += (t.actualDurationMinutes || t.durationMinutes || 60) / 60;
      } else {
        pendingTasksCount++;
      }
    });

    const attempts = await QuestionAttempt.find({ student: studentId, exam: examId }).populate("question");
    const subjectMap = {};
    const topicStats = {};

    attempts.forEach((att) => {
      const subj = att.subject || "General";
      const q = att.question;
      const top = q?.chapter || att.chapter || "General Topic";

      if (!subjectMap[subj]) {
        subjectMap[subj] = { totalAttempts: 0, correctAttempts: 0, plannedHours: 0, actualHours: 0 };
      }
      subjectMap[subj].totalAttempts++;
      if (att.isCorrect) subjectMap[subj].correctAttempts++;

      if (!topicStats[subj]) topicStats[subj] = {};
      if (!topicStats[subj][top]) topicStats[subj][top] = { total: 0, correct: 0 };
      topicStats[subj][top].total++;
      if (att.isCorrect) topicStats[subj][top].correct++;
    });

    tasks.forEach((t) => {
      const subj = t.subject;
      if (subjectMap[subj]) {
        subjectMap[subj].plannedHours += (t.durationMinutes || 60) / 60;
        if (t.status === "COMPLETED") {
          subjectMap[subj].actualHours += (t.actualDurationMinutes || t.durationMinutes || 60) / 60;
        }
      } else {
        subjectMap[subj] = {
          totalAttempts: 0,
          correctAttempts: 0,
          plannedHours: (t.durationMinutes || 60) / 60,
          actualHours: t.status === "COMPLETED" ? (t.actualDurationMinutes || t.durationMinutes || 60) / 60 : 0,
        };
      }
    });

    const subjectProgress = Object.keys(subjectMap).map((subj) => {
      const data = subjectMap[subj];
      const accuracy = data.totalAttempts > 0 ? Math.round((data.correctAttempts / data.totalAttempts) * 100) : 0;
      return {
        subject: subj,
        totalAttempts: data.totalAttempts,
        accuracy,
        plannedHours: Number(data.plannedHours.toFixed(1)),
        actualHours: Number(data.actualHours.toFixed(1)),
      };
    });

    const weakTopics = [];
    Object.keys(topicStats).forEach((subj) => {
      Object.keys(topicStats[subj]).forEach((top) => {
        const stats = topicStats[subj][top];
        const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
        if (stats.total >= 1 && accuracy < 65) {
          weakTopics.push({
            subject: subj,
            topic: top,
            accuracy,
            attempts: stats.total,
            recommendation: `Revise fundamental concepts and practice targeted questions on ${top} (${subj}).`,
          });
        }
      });
    });

    weakTopics.sort((a, b) => a.accuracy - b.accuracy);

    const weeklyActivity = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];

      const dayTasks = tasks.filter((t) => {
        if (!t.plannedDate) return false;
        return t.plannedDate.toISOString().split("T")[0] === dateStr && t.status === "COMPLETED";
      });

      const dayHours = dayTasks.reduce((acc, t) => acc + (t.actualDurationMinutes || t.durationMinutes || 60) / 60, 0);
      weeklyActivity.push({
        date: dateStr,
        dayName: d.toLocaleDateString("en-US", { weekday: "short" }),
        hours: Number(dayHours.toFixed(1)),
        completedTasks: dayTasks.length,
      });
    }

    return {
      examCode,
      totalPlannedStudyHours: Number(totalPlannedHours.toFixed(1)),
      actualStudyHours: Number(actualStudyHours.toFixed(1)),
      completedTasks: completedTasksCount,
      pendingTasks: pendingTasksCount,
      subjectProgress,
      weakTopics: weakTopics.slice(0, 6),
      weeklyActivity,
    };
  }
}

export default new StudyPlannerService();

