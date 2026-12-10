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
        "questionText options subject chapter topic difficulty explanation correctAnswer questionType examYear examCode",
      )
      .populate(
        "exam",
        "code name",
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

  async getStudentAnalytics(studentId, activeExamCode = null) {
    const matchQuery = {
      student: studentId,
      isAttempted: true,
    };

    const result = await QuestionAttempt.aggregate([
      {
        $match: matchQuery,
      },

      {
        $lookup: {
          from: "questions",
          localField: "question",
          foreignField: "_id",
          as: "questionObj",
        },
      },

      {
        $unwind: {
          path: "$questionObj",
          preserveNullAndEmptyArrays: true,
        },
      },

      {
        $lookup: {
          from: "exams",
          localField: "exam",
          foreignField: "_id",
          as: "examObj",
        },
      },

      {
        $unwind: {
          path: "$examObj",
          preserveNullAndEmptyArrays: true,
        },
      },

      ...(activeExamCode ? [{
        $match: {
          $expr: {
            $cond: {
              if: { $ne: [{ $ifNull: ["$examCode", ""] }, ""] },
              then: { $eq: [{ $toUpper: "$examCode" }, activeExamCode.toUpperCase()] },
              else: {
                $cond: {
                  if: { $ne: [{ $ifNull: ["$examObj.code", ""] }, ""] },
                  then: { $eq: [{ $toUpper: "$examObj.code" }, activeExamCode.toUpperCase()] },
                  else: {
                    $cond: {
                      if: { $ne: [{ $ifNull: ["$questionObj.examCode", ""] }, ""] },
                      then: { $eq: [{ $toUpper: "$questionObj.examCode" }, activeExamCode.toUpperCase()] },
                      else: {
                        $not: {
                          $and: [
                            { $eq: [activeExamCode.toUpperCase(), "UPSC_CSE"] },
                            { $in: [{ $toUpper: "$subject" }, ["BIOLOGY", "PHYSICS", "CHEMISTRY"]] }
                          ]
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }] : []),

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
