import Question from "../models/Question.model.js";

class QuestionRepository {
  // ==========================================
  // CREATE QUESTION
  // ==========================================

  async create(questionData) {
    return Question.create(questionData);
  }

  // ==========================================
  // GET ALL ACTIVE QUESTIONS
  // ==========================================

  async findAll(filters = {}) {
    return Question.find({
      ...filters,
      isActive: true,
    }).sort({
      createdAt: -1,
    });
  }

  // ==========================================
  // GET ONE QUESTION
  // ==========================================

  async findById(questionId) {
    return Question.findOne({
      _id: questionId,
      isActive: true,
    }).select("-correctAnswer -createdBy");
  }

  // ==========================================
  // GET BY SUBJECT
  // ==========================================

  async findBySubject(subject) {
    return Question.find({
      subject,
      isActive: true,
    }).sort({
      createdAt: -1,
    });
  }

  // ==========================================
  // GET BY SUBJECT + CHAPTER
  // ==========================================

  async findByChapter(subject, chapter) {
    return Question.find({
      subject,
      chapter,
      isActive: true,
    }).sort({
      createdAt: -1,
    });
  }

  // ==========================================
  // GET PRACTICE QUESTIONS
  //
  // IMPORTANT:
  // Practice is now SUBJECT-WISE.
  // Chapter is NOT used as an access filter.
  //
  // Example:
  // Biology -> all Biology PRACTICE questions
  // Physics -> all Physics PRACTICE questions
  // Chemistry -> all Chemistry PRACTICE questions
  //
  // Chapter will still be returned inside every
  // question so student can see where it belongs.
  // ==========================================

  async findPracticeQuestions({
    subject,
    limit = 600,
    skip = 0,
    excludeIds = [],
    user,
  }) {
    const filter = {
      questionType: "PRACTICE",
      subject,
      isActive: true,
      questionText: { $exists: true, $ne: "" },
      correctAnswer: { $in: ["A", "B", "C", "D"] },
    };

    // Students can only see published questions
    if (user && user.role !== "admin") {
      filter.isPublished = true;
    }

    // Ensure exam isolation for students (matching both ObjectId exam and examCode)
    if (user && user.role !== "admin" && user.activeExam) {
      if (typeof user.activeExam === "object" || (typeof user.activeExam === "string" && user.activeExam.length === 24)) {
        filter.$or = [{ exam: user.activeExam }, { examCode: "NEET_UG" }];
      } else {
        filter.$or = [{ examCode: user.activeExam }, { examCode: "NEET_UG" }];
      }
    } else {
      filter.$or = [{ examCode: "NEET_UG" }, { examCode: { $exists: false } }, { examCode: null }];
    }

    // ------------------------------------------
    // Exclude already solved questions if needed
    // ------------------------------------------

    if (Array.isArray(excludeIds) && excludeIds.length > 0) {
      filter._id = {
        $nin: excludeIds,
      };
    }

    return Question.find(filter)
      .select("-correctAnswer -createdBy")
      .sort({
        createdAt: 1,
        _id: 1,
      })
      .skip(Math.max(Number(skip) || 0, 0))
      .limit(Math.min(Math.max(Number(limit) || 600, 1), 600))
      .lean();
  }

  // ==========================================
  // COUNT PRACTICE QUESTIONS
  //
  // This is VERY IMPORTANT.
  //
  // It tells frontend how many questions actually
  // exist for the selected subject.
  // ==========================================

  async countPracticeQuestions(subject, user = null) {
    const filter = {
      questionType: "PRACTICE",
      subject,
      isActive: true,
      questionText: { $exists: true, $ne: "" },
      correctAnswer: { $in: ["A", "B", "C", "D"] },
    };

    // Students can only see published questions
    if (user && user.role !== "admin") {
      filter.isPublished = true;
    }

    // Ensure exam isolation for students (matching both ObjectId exam and examCode)
    if (user && user.role !== "admin" && user.activeExam) {
      if (typeof user.activeExam === "object" || (typeof user.activeExam === "string" && user.activeExam.length === 24)) {
        filter.$or = [{ exam: user.activeExam }, { examCode: "NEET_UG" }];
      } else {
        filter.$or = [{ examCode: user.activeExam }, { examCode: "NEET_UG" }];
      }
    } else {
      filter.$or = [{ examCode: "NEET_UG" }, { examCode: { $exists: false } }, { examCode: null }];
    }

    return Question.countDocuments(filter);
  }

  // ==========================================
  // GET PRACTICE QUESTION STATS
  //
  // Returns total questions subject-wise and
  // chapter-wise distribution.
  // ==========================================

  async getPracticeQuestionStats(subject) {
    return Question.aggregate([
      {
        $match: {
          questionType: "PRACTICE",
          subject,
          isActive: true,
        },
      },

      {
        $group: {
          _id: "$chapter",
          questionCount: {
            $sum: 1,
          },
        },
      },

      {
        $sort: {
          _id: 1,
        },
      },

      {
        $group: {
          _id: null,

          totalQuestions: {
            $sum: "$questionCount",
          },

          chapters: {
            $push: {
              chapter: "$_id",
              questionCount: "$questionCount",
            },
          },
        },
      },

      {
        $project: {
          _id: 0,
          totalQuestions: 1,
          chapters: 1,
        },
      },
    ]);
  }

  // ==========================================
  // COUNT QUESTIONS
  // ==========================================

  async count(filters = {}) {
    return Question.countDocuments({
      ...filters,
      isActive: true,
    });
  }

  // ==========================================
  // PYQ FULL PAPER STRUCTURE
  // ==========================================

  async getPYQFullPaperStructure() {
    return Question.aggregate([
      {
        $match: {
          questionType: "PYQ",
          isActive: true,
          exam: "NEET",
          examYear: {
            $ne: null,
          },
        },
      },

      // --------------------------------------
      // Sort by:
      // Year
      // Subject
      // Question Number
      // --------------------------------------

      {
        $sort: {
          examYear: -1,
          subject: 1,
          questionNumber: 1,
        },
      },

      // --------------------------------------
      // Group by Year + Subject
      // --------------------------------------

      {
        $group: {
          _id: {
            year: "$examYear",
            subject: "$subject",
          },

          questions: {
            $push: "$$ROOT",
          },

          questionCount: {
            $sum: 1,
          },
        },
      },

      // --------------------------------------
      // Group again by Year
      // --------------------------------------

      {
        $group: {
          _id: "$_id.year",

          subjects: {
            $push: {
              subject: "$_id.subject",
              questionCount: "$questionCount",
              questions: "$questions",
            },
          },

          totalQuestions: {
            $sum: "$questionCount",
          },
        },
      },

      // --------------------------------------
      // Latest year first
      // --------------------------------------

      {
        $sort: {
          _id: -1,
        },
      },

      // --------------------------------------
      // Final structure
      // --------------------------------------

      {
        $project: {
          _id: 0,
          year: "$_id",
          totalQuestions: 1,
          subjects: 1,
        },
      },
    ]);
  }
}

export default new QuestionRepository();
