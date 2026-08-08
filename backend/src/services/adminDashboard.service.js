import User from "../models/User.model.js";
import Question from "../models/Question.model.js";
import StudentProfile from "../models/StudentProfile.model.js";

class AdminDashboardService {
  async getDashboard() {
    const [
      totalQuestions,
      pyqQuestions,
      practiceQuestions,
      activeQuestions,
      inactiveQuestions,
      totalStudents,
      verifiedStudents,
      blockedStudents,
      suspendedStudents,
      subjectDistribution,
      difficultyDistribution,
      questionTypeDistribution,
      recentQuestions,
      recentStudents,
    ] = await Promise.all([
      // -----------------------------------------
      // QUESTIONS
      // -----------------------------------------

      Question.countDocuments(),

      Question.countDocuments({
        questionType: "PYQ",
      }),

      Question.countDocuments({
        questionType: "PRACTICE",
      }),

      Question.countDocuments({
        isActive: true,
      }),

      Question.countDocuments({
        isActive: false,
      }),

      // -----------------------------------------
      // STUDENTS
      // -----------------------------------------

      User.countDocuments({
        role: "student",
      }),

      User.countDocuments({
        role: "student",
        isVerified: true,
      }),

      User.countDocuments({
        role: "student",
        status: "blocked",
      }),

      User.countDocuments({
        role: "student",
        status: "suspended",
      }),

      // -----------------------------------------
      // SUBJECT DISTRIBUTION
      // -----------------------------------------

      Question.aggregate([
        {
          $match: {
            isActive: true,
          },
        },
        {
          $group: {
            _id: "$subject",
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]),

      // -----------------------------------------
      // DIFFICULTY DISTRIBUTION
      // -----------------------------------------

      Question.aggregate([
        {
          $match: {
            isActive: true,
          },
        },
        {
          $group: {
            _id: "$difficulty",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      // -----------------------------------------
      // QUESTION TYPE
      // -----------------------------------------

      Question.aggregate([
        {
          $group: {
            _id: "$questionType",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      // -----------------------------------------
      // RECENT QUESTIONS
      // -----------------------------------------

      Question.find({})
        .sort({
          createdAt: -1,
        })
        .limit(5)
        .select(
          "questionType subject chapter questionText difficulty examYear questionNumber isActive createdAt",
        )
        .lean(),

      // -----------------------------------------
      // RECENT STUDENTS
      // -----------------------------------------

      User.find({
        role: "student",
      })
        .sort({
          createdAt: -1,
        })
        .limit(5)
        .select(
          "fullName email phone avatar isVerified status lastLogin createdAt",
        )
        .lean(),
    ]);

    // -----------------------------------------
    // NORMALIZE SUBJECT DATA
    // -----------------------------------------

    const subjects = ["Biology", "Physics", "Chemistry"].map((subject) => {
      const found = subjectDistribution.find((item) => item._id === subject);

      return {
        subject,
        count: found?.count || 0,
      };
    });

    // -----------------------------------------
    // NORMALIZE DIFFICULTY DATA
    // -----------------------------------------

    const difficulties = ["Easy", "Medium", "Hard"].map((difficulty) => {
      const found = difficultyDistribution.find(
        (item) => item._id === difficulty,
      );

      return {
        difficulty,
        count: found?.count || 0,
      };
    });

    // -----------------------------------------
    // NORMALIZE QUESTION TYPES
    // -----------------------------------------

    const questionTypes = ["PYQ", "PRACTICE"].map((type) => {
      const found = questionTypeDistribution.find((item) => item._id === type);

      return {
        type,
        count: found?.count || 0,
      };
    });

    // -----------------------------------------
    // STUDENT STATUS
    // -----------------------------------------

    const activeStudents = Math.max(
      totalStudents - blockedStudents - suspendedStudents,
      0,
    );

    return {
      stats: {
        totalQuestions,
        pyqQuestions,
        practiceQuestions,
        activeQuestions,
        inactiveQuestions,

        totalStudents,
        activeStudents,
        verifiedStudents,
        blockedStudents,
        suspendedStudents,
      },

      subjects,

      difficulties,

      questionTypes,

      recentQuestions,

      recentStudents,
    };
  }
}

export default new AdminDashboardService();
