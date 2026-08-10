import QuestionAttempt from "../models/questionAttempt.model.js";

class QuestionAttemptRepository {
  // ==========================================
  // CREATE ATTEMPT
  // ==========================================

  async create(attemptData, options = {}) {
    const documents = await QuestionAttempt.create([attemptData], options);

    return documents[0];
  }

  // ==========================================
  // GET STUDENT ATTEMPTS
  // ==========================================

  async findByStudent(studentId, filters = {}) {
    return QuestionAttempt.find({
      student: studentId,
      ...filters,
    })
      .populate(
        "question",
        "questionText options subject chapter difficulty explanation correctAnswer questionType examYear",
      )
      .sort({ attemptedAt: -1 });
  }

  // ==========================================
  // GET BOOKMARKS
  // ==========================================

  async findBookmarks(studentId) {
    return QuestionAttempt.find({
      student: studentId,
      isBookmarked: true,
    })
      .populate(
        "question",
        "questionText options subject chapter difficulty explanation correctAnswer questionType examYear",
      )
      .sort({ attemptedAt: -1 });
  }

  // ==========================================
  // COUNT
  // ==========================================

  async count(filters = {}) {
    return QuestionAttempt.countDocuments(filters);
  }

  // ==========================================
  // UPDATE BOOKMARK
  // ==========================================

  async updateBookmark(studentId, questionId, isBookmarked) {
    return QuestionAttempt.updateMany(
      {
        student: studentId,
        question: questionId,
      },
      {
        $set: {
          isBookmarked: Boolean(isBookmarked),
        },
      },
    );
  }

  // ==========================================
  // REMOVE BOOKMARK
  // ==========================================

  async removeBookmark(studentId, questionId) {
    return QuestionAttempt.updateMany(
      {
        student: studentId,
        question: questionId,
        isBookmarked: true,
      },
      {
        $set: {
          isBookmarked: false,
        },
      },
    );
  }

  // ==========================================
  // STUDENT ANALYTICS
  // ==========================================

  async getStudentAnalytics(studentId) {
    const result = await QuestionAttempt.aggregate([
      {
        $match: {
          student: studentId,
          isAttempted: true,
        },
      },

      {
        $facet: {
          // ======================================
          // OVERALL
          // ======================================

          overall: [
            {
              $group: {
                _id: null,

                totalAttempts: {
                  $sum: 1,
                },

                correctAnswers: {
                  $sum: {
                    $cond: ["$isCorrect", 1, 0],
                  },
                },

                wrongAnswers: {
                  $sum: {
                    $cond: ["$isCorrect", 0, 1],
                  },
                },

                totalScore: {
                  $sum: "$marksObtained",
                },

                totalTime: {
                  $sum: "$timeTaken",
                },
              },
            },
          ],

          // ======================================
          // SUBJECT PERFORMANCE
          // ======================================

          subjects: [
            {
              $group: {
                _id: "$subject",

                totalAttempts: {
                  $sum: 1,
                },

                correctAnswers: {
                  $sum: {
                    $cond: ["$isCorrect", 1, 0],
                  },
                },

                wrongAnswers: {
                  $sum: {
                    $cond: ["$isCorrect", 0, 1],
                  },
                },

                score: {
                  $sum: "$marksObtained",
                },

                totalTime: {
                  $sum: "$timeTaken",
                },
              },
            },

            {
              $sort: {
                totalAttempts: -1,
              },
            },
          ],

          // ======================================
          // CHAPTER PERFORMANCE
          // ======================================

          chapters: [
            {
              $group: {
                _id: {
                  subject: "$subject",
                  chapter: "$chapter",
                },

                totalAttempts: {
                  $sum: 1,
                },

                correctAnswers: {
                  $sum: {
                    $cond: ["$isCorrect", 1, 0],
                  },
                },

                wrongAnswers: {
                  $sum: {
                    $cond: ["$isCorrect", 0, 1],
                  },
                },

                score: {
                  $sum: "$marksObtained",
                },

                totalTime: {
                  $sum: "$timeTaken",
                },
              },
            },

            {
              $sort: {
                totalAttempts: -1,
              },
            },

            {
              $limit: 50,
            },
          ],
        },
      },
    ]);

    return (
      result[0] || {
        overall: [],
        subjects: [],
        chapters: [],
      }
    );
  }
}

export default new QuestionAttemptRepository();
