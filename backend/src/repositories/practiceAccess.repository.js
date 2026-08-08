import PracticeAccess from "../models/PracticeAccess.model.js";

class PracticeAccessRepository {
  // ==========================================
  // FIND STUDENT CHAPTER ACCESS
  // ==========================================

  async findByStudentAndChapter(studentId, subject, chapter) {
    return PracticeAccess.findOne({
      student: studentId,
      subject,
      chapter,
    });
  }

  // ==========================================
  // CREATE ACCESS
  // ==========================================

  async create(accessData) {
    return PracticeAccess.create(accessData);
  }

  // ==========================================
  // UPDATE ACCESS
  // ==========================================

  async updateById(accessId, updateData) {
    return PracticeAccess.findByIdAndUpdate(accessId, updateData, {
      new: true,
      runValidators: true,
    });
  }

  // ==========================================
  // ATOMIC FREE QUESTION CONSUMPTION
  // ==========================================
  async consumeFreeQuestion(studentId, subject, chapter, session = null) {
    return PracticeAccess.findOneAndUpdate(
      {
        student: studentId,
        subject,
        chapter,
        status: "ACTIVE",

        $expr: {
          $lt: ["$freeQuestionsUsed", "$freeQuestionLimit"],
        },
      },
      {
        $inc: {
          freeQuestionsUsed: 1,
        },
      },
      {
        new: true,
        session,
      },
    );
  }

  // ==========================================
  // ATOMIC PAID QUESTION CONSUMPTION
  // ==========================================

  async consumePurchasedQuestion(studentId, subject, chapter, session = null) {
    return PracticeAccess.findOneAndUpdate(
      {
        student: studentId,
        subject,
        chapter,
        status: "ACTIVE",

        $expr: {
          $lt: ["$purchasedQuestionsUsed", "$purchasedQuestionLimit"],
        },
      },
      {
        $inc: {
          purchasedQuestionsUsed: 1,
        },
      },
      {
        new: true,
        session,
      },
    );
  }
}

export default new PracticeAccessRepository();
