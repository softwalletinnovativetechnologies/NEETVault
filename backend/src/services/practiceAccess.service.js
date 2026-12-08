import PracticeAccessRepository from "../repositories/practiceAccess.repository.js";
import PracticePack from "../models/PracticePack.js";
import ApiError from "../utils/ApiError.js";

class PracticeAccessService {
  // ======================================================
  // GET OR CREATE SUBJECT ACCESS
  //
  // IMPORTANT:
  // Access is now SUBJECT-WISE.
  //
  // Student + Subject = ONE access record
  //
  // Example:
  // Student A + Biology
  // Student A + Physics
  // Student A + Chemistry
  //
  // Chapter is NOT part of access.
  // ======================================================

  async getOrCreateAccess({ studentId, subject, session = null }) {
    if (!studentId) {
      throw new ApiError(401, "Student authentication required.");
    }

    const allowedSubjects = ["Biology", "Physics", "Chemistry", "Mathematics"];

    if (!allowedSubjects.includes(subject)) {
      throw new ApiError(400, "Invalid subject.");
    }

    // ==================================================
    // FIND EXISTING SUBJECT ACCESS
    // ==================================================

    let access = await PracticeAccessRepository.findByStudentAndSubject(
      studentId,
      subject,
      session,
    );

    // ==================================================
    // CREATE FIRST SUBJECT ACCESS
    // ==================================================

    if (!access) {
      access = await PracticeAccessRepository.create(
        {
          student: studentId,
          subject,

          // ------------------------------------------
          // FIRST 25 QUESTIONS FREE
          // ------------------------------------------

          freeQuestionLimit: 25,

          unlockedQuestions: 25,

          questionsAttempted: 0,

          // 0 = only free questions
          currentPack: 0,

          totalAmountPaid: 0,

          status: "ACTIVE",
        },
        session ? { session } : {},
      );
    }

    return access;
  }

  // ======================================================
  // CHECK QUESTION ACCESS
  //
  // practiceOrder:
  // 1, 2, 3, ... 600
  //
  // Example:
  // unlockedQuestions = 25
  //
  // Question 1-25 -> allowed
  // Question 26+  -> locked
  // ======================================================

  async checkQuestionAccess({ studentId, subject, practiceOrder }) {
    const access = await this.getOrCreateAccess({
      studentId,
      subject,
    });

    const order = Number(practiceOrder);

    const allowed = order >= 1 && order <= Number(access.unlockedQuestions);

    return {
      allowed,

      practiceOrder: order,

      unlockedQuestions: Number(access.unlockedQuestions),

      currentPack: Number(access.currentPack),

      questionsAttempted: Number(access.questionsAttempted),

      freeQuestionLimit: Number(access.freeQuestionLimit),

      totalAmountPaid: Number(access.totalAmountPaid),

      status: access.status,
    };
  }

  // ======================================================
  // CONSUME QUESTION
  //
  // Called when student submits a practice answer.
  //
  // IMPORTANT:
  // No chapter is required.
  // ======================================================

  async consumeQuestion({ studentId, subject, session = null }) {
    const access = await this.getOrCreateAccess({
      studentId,
      subject,
      session,
    });

    // ==================================================
    // CHECK STATUS
    // ==================================================

    if (access.status !== "ACTIVE") {
      throw new ApiError(403, "Practice access is not active.");
    }

    // ==================================================
    // CHECK UNLOCKED LIMIT
    // ==================================================

    if (Number(access.questionsAttempted) >= Number(access.unlockedQuestions)) {
      throw new ApiError(
        403,
        "Practice limit reached. Please unlock the next pack.",
      );
    }

    // ==================================================
    // INCREMENT ATTEMPT
    // ==================================================

    const updated = await PracticeAccessRepository.incrementAttempt(
      studentId,
      subject,
      session,
    );

    if (!updated) {
      throw new ApiError(404, "Practice access not found.");
    }

    return updated;
  }

  // ======================================================
  // UNLOCK NEXT PACK
  //
  // Example:
  //
  // Free = 25
  //
  // Pack 1 = +50
  // Pack 2 = +50
  // Pack 3 = +100
  //
  // Price comes from PracticePack collection.
  // ======================================================

  async unlockNextPack({ studentId, subject, purchaseId, amount }) {
    const access = await this.getOrCreateAccess({
      studentId,
      subject,
    });

    // ==================================================
    // NEXT PACK NUMBER
    // ==================================================

    const nextPackNumber = Number(access.currentPack) + 1;

    // ==================================================
    // FIND PACK
    // ==================================================

    const pack = await PracticePack.findOne({
      subject,
      packNumber: nextPackNumber,
      isActive: true,
    });

    if (!pack) {
      throw new ApiError(404, "No more practice packs available.");
    }

    // ==================================================
    // UNLOCK QUESTIONS
    // ==================================================

    const updated = await PracticeAccessRepository.unlockQuestions(
      studentId,
      subject,

      Number(pack.questionLimit),

      amount !== undefined && amount !== null
        ? Number(amount)
        : Number(pack.sellingPrice),

      purchaseId,
    );

    if (!updated) {
      throw new ApiError(404, "Practice access not found.");
    }

    return {
      access: updated,
      pack,
    };
  }
}

export default new PracticeAccessService();
