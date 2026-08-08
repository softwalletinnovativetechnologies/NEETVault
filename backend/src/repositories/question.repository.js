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
    }).sort({ createdAt: -1 });
  }

  // ==========================================
  // GET ONE QUESTION
  // ==========================================

  async findById(questionId) {
    return Question.findOne({
      _id: questionId,
      isActive: true,
    });
  }

  // ==========================================
  // GET BY SUBJECT
  // ==========================================

  async findBySubject(subject) {
    return Question.find({
      subject,
      isActive: true,
    }).sort({ createdAt: -1 });
  }

  // ==========================================
  // GET BY SUBJECT + CHAPTER
  // ==========================================

  async findByChapter(subject, chapter) {
    return Question.find({
      subject,
      chapter,
      isActive: true,
    }).sort({ createdAt: -1 });
  }

  // ==========================================
  // GET PRACTICE QUESTIONS
  // ==========================================

  async findPracticeQuestions({ subject, chapter, limit = 20 }) {
    const filter = {
      questionType: "PRACTICE",
      subject,
      isActive: true,
    };

    if (chapter) {
      filter.chapter = chapter;
    }

    return Question.find(filter)
      .select("-correctAnswer -createdBy")
      .sort({ createdAt: 1 })
      .limit(limit)
      .lean();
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
  async getPYQFullPaperStructure() {
    return Question.aggregate([
      {
        $match: {
          questionType: "PYQ",
          isActive: true,
          exam: "NEET",
          examYear: { $ne: null },
        },
      },

      {
        $sort: {
          examYear: -1,
          subject: 1,
          questionNumber: 1,
        },
      },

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

      {
        $sort: {
          _id: -1,
        },
      },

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
