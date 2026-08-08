import User from "../models/User.model.js";
import StudentProfile from "../models/StudentProfile.model.js";
import Question from "../models/Question.model.js";
import QuestionAttempt from "../models/questionAttempt.model.js";

class AnalyticsAdminService {
  // =====================================================
  // OVERVIEW
  // =====================================================

  async getOverview() {
    const [
      totalStudents,
      activeStudents,
      blockedStudents,
      suspendedStudents,
      completedProfiles,
      totalQuestions,
      totalAttempts,
      questionStats,
    ] = await Promise.all([
      User.countDocuments({
        role: "student",
      }),

      User.countDocuments({
        role: "student",
        status: "active",
      }),

      User.countDocuments({
        role: "student",
        status: "blocked",
      }),

      User.countDocuments({
        role: "student",
        status: "suspended",
      }),

      StudentProfile.countDocuments({
        profileCompleted: true,
      }),

      Question.countDocuments({
        isActive: true,
      }),

      QuestionAttempt.countDocuments(),

      StudentProfile.aggregate([
        {
          $group: {
            _id: null,
            averageScore: {
              $avg: "$averageScore",
            },
            averageStreak: {
              $avg: "$streak",
            },
            totalQuestionsSolved: {
              $sum: "$questionsSolved",
            },
            totalStudyTime: {
              $sum: "$totalStudyTime",
            },
            totalMockTests: {
              $sum: "$mockTestsAttempted",
            },
          },
        },
      ]),
    ]);

    const stats = questionStats[0] || {};

    return {
      students: {
        total: totalStudents,
        active: activeStudents,
        blocked: blockedStudents,
        suspended: suspendedStudents,
        completedProfiles,
        incompleteProfiles: Math.max(totalStudents - completedProfiles, 0),
      },

      questions: {
        total: totalQuestions,
      },

      attempts: {
        total: totalAttempts,
      },

      performance: {
        averageScore: Math.round(Number(stats.averageScore || 0) * 100) / 100,

        averageStreak: Math.round(Number(stats.averageStreak || 0) * 100) / 100,

        totalQuestionsSolved: stats.totalQuestionsSolved || 0,

        totalStudyTime: stats.totalStudyTime || 0,

        totalMockTests: stats.totalMockTests || 0,
      },
    };
  }

  // =====================================================
  // STUDENT DISTRIBUTION
  // =====================================================

  async getStudentDistribution() {
    const [
      classDistribution,
      targetYearDistribution,
      preparationLevelDistribution,
      genderDistribution,
    ] = await Promise.all([
      StudentProfile.aggregate([
        {
          $group: {
            _id: "$currentClass",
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

      StudentProfile.aggregate([
        {
          $group: {
            _id: "$targetYear",
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            _id: 1,
          },
        },
      ]),

      StudentProfile.aggregate([
        {
          $group: {
            _id: "$preparationLevel",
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

      StudentProfile.aggregate([
        {
          $group: {
            _id: "$gender",
            count: {
              $sum: 1,
            },
          },
        },
      ]),
    ]);

    return {
      classDistribution,
      targetYearDistribution,
      preparationLevelDistribution,
      genderDistribution,
    };
  }

  // =====================================================
  // QUESTION DISTRIBUTION
  // =====================================================

  async getQuestionDistribution() {
    const [bySubject, byType, byDifficulty] = await Promise.all([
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

      Question.aggregate([
        {
          $match: {
            isActive: true,
          },
        },
        {
          $group: {
            _id: "$questionType",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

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
    ]);

    return {
      bySubject,
      byType,
      byDifficulty,
    };
  }

  // =====================================================
  // REGISTRATION TREND
  // =====================================================

  async getRegistrationTrend(days = 30) {
    const safeDays = Math.min(Math.max(Number(days) || 30, 7), 365);

    const startDate = new Date();

    startDate.setDate(startDate.getDate() - safeDays + 1);

    const registrations = await User.aggregate([
      {
        $match: {
          role: "student",
          createdAt: {
            $gte: startDate,
          },
        },
      },

      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },

          count: {
            $sum: 1,
          },
        },
      },

      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    return registrations;
  }

  // =====================================================
  // PERFORMANCE SUMMARY
  // =====================================================

  async getPerformanceSummary() {
    const [scoreDistribution, progressDistribution, subjectPerformance] =
      await Promise.all([
        StudentProfile.aggregate([
          {
            $bucket: {
              groupBy: "$averageScore",

              boundaries: [0, 200, 400, 500, 600, 650, 700, 720, 1000],

              default: "720+",

              output: {
                count: {
                  $sum: 1,
                },
              },
            },
          },
        ]),

        StudentProfile.aggregate([
          {
            $bucket: {
              groupBy: "$overallProgress",

              boundaries: [0, 25, 50, 75, 100],

              default: "100+",

              output: {
                count: {
                  $sum: 1,
                },
              },
            },
          },
        ]),

        StudentProfile.aggregate([
          {
            $facet: {
              physics: [
                {
                  $group: {
                    _id: "$strongSubject",
                    count: {
                      $sum: 1,
                    },
                  },
                },
              ],

              weakSubjects: [
                {
                  $group: {
                    _id: "$weakSubject",
                    count: {
                      $sum: 1,
                    },
                  },
                },
              ],
            },
          },
        ]),
      ]);

    return {
      scoreDistribution,
      progressDistribution,
      subjectPerformance: subjectPerformance[0] || {
        physics: [],
        weakSubjects: [],
      },
    };
  }

  // =====================================================
  // TOP STUDENTS
  // =====================================================

  async getTopStudents(limit = 10) {
    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);

    const students = await StudentProfile.find()
      .populate("user", "fullName email phone status avatar")
      .sort({
        averageScore: -1,
        overallProgress: -1,
        questionsSolved: -1,
      })
      .limit(safeLimit)
      .lean();

    return students;
  }

  // =====================================================
  // COMPLETE ANALYTICS
  // =====================================================

  async getAnalytics(days = 30) {
    const [
      overview,
      studentDistribution,
      questionDistribution,
      registrationTrend,
      performance,
      topStudents,
    ] = await Promise.all([
      this.getOverview(),

      this.getStudentDistribution(),

      this.getQuestionDistribution(),

      this.getRegistrationTrend(days),

      this.getPerformanceSummary(),

      this.getTopStudents(),
    ]);

    return {
      overview,
      studentDistribution,
      questionDistribution,
      registrationTrend,
      performance,
      topStudents,
    };
  }
}

export default new AnalyticsAdminService();
