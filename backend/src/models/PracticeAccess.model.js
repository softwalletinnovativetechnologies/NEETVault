import mongoose from "mongoose";

const practiceAccessSchema = new mongoose.Schema(
  {
    // ==========================================
    // STUDENT
    // ==========================================

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // ==========================================
    // SUBJECT
    //
    // IMPORTANT:
    // Access is subject-wise.
    // ==========================================

    subject: {
      type: String,
      enum: ["Biology", "Physics", "Chemistry"],
      required: true,
      index: true,
    },

    // ==========================================
    // FREE QUESTIONS
    // ==========================================

    freeQuestionLimit: {
      type: Number,
      default: 25,
      min: 0,
    },

    // ==========================================
    // UNLOCKED QUESTIONS
    //
    // Initially 25.
    //
    // After Pack 1:
    // 25 + pack.questionLimit
    // ==========================================

    unlockedQuestions: {
      type: Number,
      default: 25,
      min: 0,
    },

    // ==========================================
    // ATTEMPTED QUESTIONS
    // ==========================================

    questionsAttempted: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ==========================================
    // CURRENT PACK
    //
    // 0 = Free
    // 1 = Pack 1
    // 2 = Pack 2
    // ==========================================

    currentPack: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ==========================================
    // TOTAL PAYMENT
    // ==========================================

    totalAmountPaid: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ==========================================
    // STATUS
    // ==========================================

    status: {
      type: String,
      enum: ["ACTIVE", "BLOCKED", "EXPIRED"],
      default: "ACTIVE",
      index: true,
    },
  },

  {
    timestamps: true,
    versionKey: false,
  },
);

// ======================================================
// UNIQUE ACCESS
//
// ONE STUDENT + ONE SUBJECT = ONE ACCESS
//
// Example:
//
// student A + Biology
// student A + Physics
// student A + Chemistry
//
// ======================================================

practiceAccessSchema.index(
  {
    student: 1,
    subject: 1,
  },
  {
    unique: true,
  },
);

export default mongoose.model("PracticeAccess", practiceAccessSchema);
