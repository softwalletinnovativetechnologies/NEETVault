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
    // PRACTICE SCOPE
    // ==========================================

    subject: {
      type: String,
      enum: ["Biology", "Physics", "Chemistry"],
      required: true,
      index: true,
    },

    chapter: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    // ==========================================
    // FREE ACCESS
    // ==========================================

    freeQuestionLimit: {
      type: Number,
      default: 20,
      min: 0,
    },

    freeQuestionsUsed: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ==========================================
    // PAID ACCESS
    // ==========================================

    purchasedQuestionLimit: {
      type: Number,
      default: 0,
      min: 0,
    },

    purchasedQuestionsUsed: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ==========================================
    // PURCHASE INFORMATION
    // ==========================================

    purchaseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PracticePurchase",
      default: null,
    },

    // ==========================================
    // STATUS
    // ==========================================

    status: {
      type: String,
      enum: ["ACTIVE", "EXHAUSTED", "EXPIRED"],
      default: "ACTIVE",
      index: true,
    },

    // ==========================================
    // EXPIRY
    // ==========================================

    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// ==========================================
// UNIQUE ACCESS PER STUDENT + CHAPTER
// ==========================================

practiceAccessSchema.index(
  {
    student: 1,
    subject: 1,
    chapter: 1,
  },
  {
    unique: true,
  },
);

const PracticeAccess = mongoose.model("PracticeAccess", practiceAccessSchema);

export default PracticeAccess;
