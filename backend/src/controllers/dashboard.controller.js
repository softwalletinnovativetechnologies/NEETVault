import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import StudentService from "../services/student.service.js";
import QuestionAttempt from "../models/questionAttempt.model.js";

// ======================================================
// HELPER - START OF TODAY
// ======================================================

const getStartOfToday = () => {
  const now = new Date();

  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
};

// ======================================================
// HELPER - START OF DAY
// ======================================================

const getStartOfDay = (date) => {
  const d = new Date(date);

  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
};

// ======================================================
// CALCULATE STREAK
// ======================================================

const calculateStreak = (attemptDates) => {
  if (!attemptDates.length) {
    return 0;
  }

  const uniqueDays = [
    ...new Set(
      attemptDates.map((date) => {
        const d = new Date(date);

        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
          2,
          "0",
        )}-${String(d.getDate()).padStart(2, "0")}`;
      }),
    ),
  ]
    .map((date) => new Date(date))
    .sort((a, b) => b - a);

  if (!uniqueDays.length) {
    return 0;
  }

  const today = getStartOfToday();

  const latestDay = getStartOfDay(uniqueDays[0]);

  const diffFromToday = Math.floor(
    (today.getTime() - latestDay.getTime()) / (1000 * 60 * 60 * 24),
  );

  // If last activity was more than yesterday/today,
  // current streak is zero.
  if (diffFromToday > 1) {
    return 0;
  }

  let streak = 1;

  for (let i = 1; i < uniqueDays.length; i++) {
    const current = getStartOfDay(uniqueDays[i - 1]);
    const previous = getStartOfDay(uniqueDays[i]);

    const difference = Math.floor(
      (current.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (difference === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
};

// ======================================================
// STUDENT DASHBOARD
// ======================================================

export const getDashboard = asyncHandler(async (req, res) => {
  const studentId = req.user?._id;

  if (!studentId) {
    return res.status(401).json({
      success: false,
      message: "Student authentication required.",
    });
  }

  // ====================================================
  // GET STUDENT PROFILE
  // ====================================================

  const profile = await StudentService.getProfile(studentId);
  await profile.populate("activeExam");

  if (!profile) {
    return res.status(404).json({
      success: false,
      message: "Student profile not found.",
    });
  }

  // ====================================================
  // GET ALL ATTEMPTS
  // ====================================================

  const activeExamCode = profile.activeExam?.code;

  const attempts = await QuestionAttempt.find({
    student: studentId,
  })
    .populate({
      path: "exam",
      select: "code name",
    })
    .populate({
      path: "question",
      select: "exam questionType",
    })
    .select(
      "question questionType subject chapter exam examCode selectedAnswer correctAnswer isCorrect marksObtained timeTaken attemptedAt",
    )
    .sort({
      attemptedAt: -1,
    })
    .lean();

  const filteredAttempts = activeExamCode
    ? attempts.filter((a) => {
        // Strict matching using stored attempt examCode or populated exam code
        if (a.examCode) {
          return a.examCode.toUpperCase() === activeExamCode.toUpperCase();
        }
        if (a.exam && a.exam.code) {
          return a.exam.code.toUpperCase() === activeExamCode.toUpperCase();
        }
        // If attempt has no exam or examCode, associate/fallback to active exam for seamless backward compatibility
        return true;
      })
    : attempts;

  // ====================================================
  // BASIC STATS
  // ====================================================

  const questionsSolved = filteredAttempts.length;

  const correctAnswers = filteredAttempts.filter(
    (attempt) => attempt.isCorrect === true,
  ).length;

  const wrongAnswers = filteredAttempts.filter(
    (attempt) => attempt.isCorrect === false,
  ).length;

  const accuracy =
    questionsSolved > 0
      ? Number(((correctAnswers / questionsSolved) * 100).toFixed(1))
      : 0;

  // ====================================================
  // TOTAL STUDY TIME
  // ====================================================

  const totalStudyTime = filteredAttempts.reduce(
    (total, attempt) => total + Number(attempt.timeTaken || 0),
    0,
  );

  // ====================================================
  // TODAY'S ATTEMPTS
  // ====================================================

  const startOfToday = getStartOfToday();

  const todayAttempts = filteredAttempts.filter((attempt) => {
    return new Date(attempt.attemptedAt) >= startOfToday;
  });

  const todayQuestions = todayAttempts.length;

  const todayCorrectAnswers = todayAttempts.filter(
    (attempt) => attempt.isCorrect === true,
  ).length;

  const todayWrongAnswers = todayAttempts.filter(
    (attempt) => attempt.isCorrect === false,
  ).length;

  const todayAccuracy =
    todayQuestions > 0
      ? Number(((todayCorrectAnswers / todayQuestions) * 100).toFixed(1))
      : 0;

  const todayStudyTime = todayAttempts.reduce(
    (total, attempt) => total + Number(attempt.timeTaken || 0),
    0,
  );

  // ====================================================
  // STREAK
  // ====================================================

  const streak = calculateStreak(
    filteredAttempts.map((attempt) => attempt.attemptedAt),
  );

  // ====================================================
  // TARGET SCORE
  // ====================================================

  const targetScore = Number(profile.targetScore ?? profile.goalScore ?? 720);

  // ====================================================
  // DAILY GOAL
  // ====================================================

  const dailyQuestionGoal = Number(
    profile.dailyQuestionGoal ?? profile.questionGoal ?? 120,
  );

  // ====================================================
  // MOCK TESTS
  // ====================================================

  const mockTestsAttempted = Number(profile.mockTestsAttempted || 0);

  // ====================================================
  // OVERALL PROGRESS
  // ====================================================

  const overallProgress = Number(profile.overallProgress || 0);

  // ====================================================
  // SUBJECT PERFORMANCE
  // ====================================================

  const subjectNames = ["Biology", "Physics", "Chemistry"];

  const subjects = subjectNames.map((subject) => {
    const subjectAttempts = filteredAttempts.filter(
      (attempt) => attempt.subject === subject,
    );

    const totalAttempts = subjectAttempts.length;

    const subjectCorrect = subjectAttempts.filter(
      (attempt) => attempt.isCorrect === true,
    ).length;

    const subjectAccuracy =
      totalAttempts > 0
        ? Number(((subjectCorrect / totalAttempts) * 100).toFixed(1))
        : 0;

    return {
      subject,
      totalAttempts,
      correctAnswers: subjectCorrect,
      wrongAnswers: totalAttempts - subjectCorrect,
      accuracy: subjectAccuracy,
    };
  });

  // ====================================================
  // RESPONSE
  // ====================================================

  const dashboardData = {
    profile,
    activeExam: profile.activeExam,

    targetScore,

    dailyQuestionGoal,

    questionsSolved,

    correctAnswers,

    wrongAnswers,

    accuracy,

    averageScore: accuracy,

    totalStudyTime,

    streak,

    mockTestsAttempted,

    overallProgress,

    subjects,

    today: {
      questions: todayQuestions,

      correctAnswers: todayCorrectAnswers,

      wrongAnswers: todayWrongAnswers,

      accuracy: todayAccuracy,

      studyTime: todayStudyTime,
    },

    stats: {
      questionsSolved,

      correctAnswers,

      wrongAnswers,

      studyHours: Number((totalStudyTime / 60).toFixed(2)),

      studyMinutes: totalStudyTime,

      streak,

      mockTests: mockTestsAttempted,

      progress: overallProgress,

      averageScore: accuracy,

      accuracy,

      targetScore,

      dailyQuestionGoal,
    },
  };

  console.log("========== DASHBOARD DATA ==========");

  console.log({
    studentId: String(studentId),
    questionsSolved,
    correctAnswers,
    wrongAnswers,
    accuracy,
    totalStudyTime,
    streak,
    todayQuestions,
  });

  console.log("====================================");

  return res
    .status(200)
    .json(new ApiResponse(200, "Dashboard Loaded Successfully", dashboardData));
});
