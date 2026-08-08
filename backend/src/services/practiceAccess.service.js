import PracticeAccessRepository from "../repositories/practiceAccess.repository.js";
import ApiError from "../utils/ApiError.js";

const ALLOWED_SUBJECTS = ["Biology", "Physics", "Chemistry"];

const DEFAULT_FREE_LIMIT = 20;

class PracticeAccessService {
  // ==========================================
  // VALIDATE SUBJECT
  // ==========================================

  validateSubject(subject) {
    if (!ALLOWED_SUBJECTS.includes(subject)) {
      throw new ApiError(400, "Invalid subject.");
    }
  }

  // ==========================================
  // GET / CREATE ACCESS
  // ==========================================

  async getOrCreateAccess({ studentId, subject, chapter }) {
    this.validateSubject(subject);

    if (!chapter?.trim()) {
      throw new ApiError(400, "Chapter is required.");
    }

    let access = await PracticeAccessRepository.findByStudentAndChapter(
      studentId,
      subject,
      chapter,
    );

    if (!access) {
      access = await PracticeAccessRepository.create({
        student: studentId,
        subject,
        chapter,

        freeQuestionLimit: DEFAULT_FREE_LIMIT,

        freeQuestionsUsed: 0,

        purchasedQuestionLimit: 0,

        purchasedQuestionsUsed: 0,

        status: "ACTIVE",
      });
    }

    return this.buildAccessResponse(access);
  }

  // ==========================================
  // ACCESS RESPONSE
  // ==========================================

  buildAccessResponse(access) {
    const freeRemaining = Math.max(
      access.freeQuestionLimit - access.freeQuestionsUsed,
      0,
    );

    const purchasedRemaining = Math.max(
      access.purchasedQuestionLimit - access.purchasedQuestionsUsed,
      0,
    );

    const totalRemaining = freeRemaining + purchasedRemaining;

    return {
      id: access._id,

      subject: access.subject,

      chapter: access.chapter,

      freeLimit: access.freeQuestionLimit,

      freeUsed: access.freeQuestionsUsed,

      freeRemaining,

      purchasedLimit: access.purchasedQuestionLimit,

      purchasedUsed: access.purchasedQuestionsUsed,

      purchasedRemaining,

      totalRemaining,

      canPractice: totalRemaining > 0,

      requiresPurchase: totalRemaining <= 0,

      status: access.status,

      expiresAt: access.expiresAt,
    };
  }

  // ==========================================
  // CONSUME QUESTION
  // ==========================================

  async consumeQuestion({ studentId, subject, chapter }) {
    const access = await PracticeAccessRepository.findByStudentAndChapter(
      studentId,
      subject,
      chapter,
      (session = null),
    );

    if (!access) {
      throw new ApiError(404, "Practice access not found.");
    }

    // ------------------------------------------
    // FREE QUOTA
    // ------------------------------------------

    if (access.freeQuestionsUsed < access.freeQuestionLimit) {
      const updated = await PracticeAccessRepository.consumeFreeQuestion(
        studentId,
        subject,
        chapter,
        session,
      );

      if (updated) {
        return {
          access: this.buildAccessResponse(updated),
          accessType: "FREE",
        };
      }
    }

    // ------------------------------------------
    // PAID QUOTA
    // ------------------------------------------

    if (access.purchasedQuestionsUsed < access.purchasedQuestionLimit) {
      const updated = await PracticeAccessRepository.consumePurchasedQuestion(
        studentId,
        subject,
        chapter,
        session,
      );

      if (updated) {
        return {
          access: this.buildAccessResponse(updated),
          accessType: "PURCHASED",
        };
      }
    }

    // ------------------------------------------
    // NO ACCESS
    // ------------------------------------------

    throw new ApiError(
      402,
      "Free practice limit exhausted. Please unlock more practice questions.",
    );
  }
}

export default new PracticeAccessService();
