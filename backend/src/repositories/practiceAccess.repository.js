import PracticeAccess from "../models/PracticeAccess.model.js";

class PracticeAccessRepository {
  // ======================================================
  // FIND STUDENT + SUBJECT ACCESS
  // ======================================================

  async findByStudentAndSubject(studentId, subject) {
    return PracticeAccess.findOne({
      student: studentId,
      subject,
    });
  }

  // ======================================================
  // CREATE
  // ======================================================

  async create(accessData, options = {}) {
    const [access] = await PracticeAccess.create([accessData], options);

    return access;
  }

  // ======================================================
  // INCREMENT ATTEMPT
  // ======================================================

  async incrementAttempt(studentId, subject, session = null) {
    const query = PracticeAccess.findOneAndUpdate(
      {
        student: studentId,
        subject,
      },
      {
        $inc: {
          questionsAttempted: 1,
        },
      },
      {
        new: true,
      },
    );

    if (session) {
      query.session(session);
    }

    return query;
  }

  // ======================================================
  // UNLOCK NEXT PACK
  // ======================================================

  async unlockQuestions(studentId, subject, questionLimit, amount, purchaseId) {
    return PracticeAccess.findOneAndUpdate(
      {
        student: studentId,
        subject,
      },
      {
        $inc: {
          unlockedQuestions: Number(questionLimit) || 0,
          currentPack: 1,
          totalAmountPaid: Number(amount) || 0,
        },
        $set: {
          status: "ACTIVE",
        },
      },
      {
        new: true,
      },
    );
  }
}

export default new PracticeAccessRepository();
