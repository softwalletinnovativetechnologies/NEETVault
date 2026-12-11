import User from "../models/User.model.js";
import TestAttempt from "../models/TestAttempt.model.js";
import Question from "../models/Question.model.js";
import MockTest from "../models/MockTest.model.js";
import ActivityLogService from "../services/activityLog.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

export const getPlatformReports = asyncHandler(async (req, res) => {
  const { reportType = "users", search = "", page = 1, limit = 20, sortBy = "createdAt", sortOrder = "desc" } = req.query;
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  let data = [];
  let total = 0;
  let summary = {};

  if (reportType === "users") {
    const filter = search ? { $or: [{ fullName: { $regex: search, $options: "i" } }, { email: { $regex: search, $options: "i" } }] } : {};
    const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };
    [data, total] = await Promise.all([
      User.find(filter).select("-password").sort(sort).skip(skip).limit(limitNum),
      User.countDocuments(filter),
    ]);
    summary = { totalUsers: total, totalStudents: await User.countDocuments({ role: "student" }), totalAdmins: await User.countDocuments({ role: "admin" }) };
  } else if (reportType === "attempts") {
    const filter = search ? (search.toLowerCase() === "submitted" || search.toLowerCase() === "true" ? { isSubmitted: true } : search.toLowerCase() === "in progress" || search.toLowerCase() === "false" ? { isSubmitted: false } : {}) : {};
    const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };
    let [attemptsList, totalCount] = await Promise.all([
      TestAttempt.find(filter).populate("mockTest", "title").populate("test", "title").sort(sort).skip(skip).limit(limitNum).lean(),
      TestAttempt.countDocuments(filter),
    ]);
    total = totalCount;

    const studentIds = [...new Set(attemptsList.map(a => a.student).filter(Boolean))];
    const users = await User.find({ _id: { $in: studentIds } }).select("fullName email").lean();
    const userMap = new Map(users.map(u => [u._id.toString(), u]));

    data = attemptsList.map(a => {
      const rawStudentId = a.student;
      const userDoc = rawStudentId ? userMap.get(rawStudentId.toString()) : null;
      const studentName = rawStudentId
        ? (userDoc ? (userDoc.fullName || "N/A") : `Deleted User (ID: ${rawStudentId})`)
        : "Unknown User";
      const studentEmail = rawStudentId
        ? (userDoc ? (userDoc.email || "N/A") : "N/A")
        : "N/A";

      return {
        ...a,
        student: userDoc || (rawStudentId ? { _id: rawStudentId, fullName: studentName, email: studentEmail } : null),
        studentName,
        studentEmail,
        mockTestTitle: a.mockTest?.title || a.test?.title || "N/A",
        score: a.score ?? 0,
        submissionStatus: a.isSubmitted === true ? "Submitted" : (a.isSubmitted === false ? "In Progress" : "Not Specified"),
      };
    });
    const avgScoreAgg = await TestAttempt.aggregate([
      { $match: { isSubmitted: true } },
      { $group: { _id: null, avgScore: { $avg: "$score" }, totalCompleted: { $sum: 1 } } },
    ]);
    summary = { totalAttempts: total, completedAttempts: avgScoreAgg[0]?.totalCompleted || 0, averageScore: Math.round((avgScoreAgg[0]?.avgScore || 0) * 100) / 100 };
  } else if (reportType === "questions") {
    const filter = search ? { $or: [{ questionText: { $regex: search, $options: "i" } }, { subject: { $regex: search, $options: "i" } }] } : {};
    const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };
    let [questionsList, totalCount] = await Promise.all([
      Question.find(filter).select("questionText subject chapter difficulty examCode").sort(sort).skip(skip).limit(limitNum).lean(),
      Question.countDocuments(filter),
    ]);
    total = totalCount;
    data = questionsList.map(q => ({
      ...q,
      text: q.questionText,
    }));
    summary = { totalQuestions: total, subjectCounts: await Question.aggregate([{ $group: { _id: "$subject", count: { $sum: 1 } } }]) };
  } else if (reportType === "mockTests") {
    const filter = search ? { title: { $regex: search, $options: "i" } } : {};
    const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };
    let [testsList, totalCount] = await Promise.all([
      MockTest.find(filter).populate("exam", "name code").sort(sort).skip(skip).limit(limitNum).lean(),
      MockTest.countDocuments(filter),
    ]);
    total = totalCount;
    data = testsList.map(m => ({
      ...m,
      totalMarks: (m.questions?.length || 0) * (m.markingScheme?.correctMarks || 4),
      passingMarks: "Not configured",
    }));
    summary = { totalMockTests: total };
  }

  await ActivityLogService.logActivity({
    user: req.user._id,
    activityType: "REPORT_GENERATED",
    description: `Generated admin report of type: ${reportType}`,
    metadata: { reportType, total },
    ipAddress: req.ip,
  });

  return res.status(200).json(
    new ApiResponse(200, "Report generated successfully.", {
      reportType,
      summary,
      data,
      pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) || 1 },
    })
  );
});

export const exportReportCSV = async (req, res) => {
  try {
    const { reportType = "users" } = req.query;
    let records = [];
    let csvHeader = "";
    let csvRows = [];

    if (reportType === "users") {
      records = await User.find({}).select("fullName email role createdAt").lean();
      csvHeader = "ID,Full Name,Email,Role,Created At\n";
      csvRows = records.map((u) => `"${u._id}","${u.fullName || ''}","${u.email || ''}","${u.role || ''}","${u.createdAt ? new Date(u.createdAt).toISOString() : ''}"`);
    } else if (reportType === "attempts") {
      records = await TestAttempt.find({}).populate("mockTest", "title").populate("test", "title").lean();

      const studentIds = [...new Set(records.map(a => a.student).filter(Boolean))];
      const users = await User.find({ _id: { $in: studentIds } }).select("fullName email").lean();
      const userMap = new Map(users.map(u => [u._id.toString(), u]));

      csvHeader = "ID,Student Name,Student Email,Mock Test,Score,Submission Status,Submitted At\n";
      csvRows = records.map((a) => {
        const rawStudentId = a.student;
        const userDoc = rawStudentId ? userMap.get(rawStudentId.toString()) : null;

        const studentNameVal = rawStudentId
          ? (userDoc ? (userDoc.fullName || 'N/A') : `Deleted User (ID: ${rawStudentId})`)
          : 'Unknown User';
        const studentEmailVal = rawStudentId
          ? (userDoc ? (userDoc.email || 'N/A') : 'N/A')
          : 'N/A';

        const studentName = studentNameVal.replace(/"/g, '""');
        const studentEmail = studentEmailVal.replace(/"/g, '""');
        const mockTestTitle = (a.mockTest?.title || a.test?.title || 'N/A').replace(/"/g, '""');
        const score = a.score ?? 0;
        const submissionStatus = a.isSubmitted === true ? 'Submitted' : (a.isSubmitted === false ? 'In Progress' : 'Not Specified');
        const submittedAt = a.submittedAt ? new Date(a.submittedAt).toISOString() : '';
        return `"${a._id}","${studentName}","${studentEmail}","${mockTestTitle}",${score},"${submissionStatus}","${submittedAt}"`;
      });
    } else if (reportType === "questions") {
      records = await Question.find({}).select("questionText subject chapter difficulty examCode").lean();
      csvHeader = "ID,Subject,Chapter,Difficulty,Exam Code,Question Text\n";
      csvRows = records.map((q) => {
        const subject = (q.subject || '').replace(/"/g, '""');
        const chapter = (q.chapter || '').replace(/"/g, '""');
        const difficulty = (q.difficulty || '').replace(/"/g, '""');
        const examCode = (q.examCode || '').replace(/"/g, '""');
        const qText = (q.questionText || '').replace(/"/g, '""');
        return `"${q._id}","${subject}","${chapter}","${difficulty}","${examCode}","${qText}"`;
      });
    } else if (reportType === "mockTests") {
      records = await MockTest.find({}).populate("exam", "name code").lean();
      csvHeader = "ID,Title,Duration (Minutes),Total Marks,Passing Marks,Active Status\n";
      csvRows = records.map((m) => {
        const title = (m.title || '').replace(/"/g, '""');
        const duration = m.durationMinutes || 0;
        const totalMarks = (m.questions?.length || 0) * (m.markingScheme?.correctMarks || 4);
        const passingMarks = "Not configured";
        const activeStatus = m.isActive ? "Active" : "Inactive";
        return `"${m._id}","${title}",${duration},${totalMarks},"${passingMarks}","${activeStatus}"`;
      });
    }

    const csvContent = csvHeader + csvRows.join("\n");
    await ActivityLogService.logActivity({
      user: req.user._id,
      activityType: "REPORT_CSV_EXPORTED",
      description: `Exported CSV report for type: ${reportType}`,
      metadata: { reportType, count: records.length },
      ipAddress: req.ip,
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=neetvault_${reportType}_report.csv`);
    return res.status(200).send(csvContent);
  } catch (err) {
    console.error("CSV Export Error:", err);
    return res.status(500).json({ success: false, message: "Failed to export CSV report." });
  }
};
