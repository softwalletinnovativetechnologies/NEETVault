import mongoose from "mongoose";

const questionAttemptSchema = new mongoose.Schema(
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
    // QUESTION
    // ==========================================

    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
      index: true,
    },

    // ==========================================
    // QUESTION SNAPSHOT
    // ==========================================

    questionType: {
      type: String,
      enum: ["PYQ", "PRACTICE"],
      required: true,
      index: true,
    },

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

    examYear: {
      type: Number,
      default: null,
      index: true,
    },

    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      default: null,
      index: true,
    },

    examCode: {
      type: String,
      default: "",
      uppercase: true,
      index: true,
    },

    // ==========================================
    // ANSWER
    // ==========================================

    selectedAnswer: {
      type: String,
      enum: ["A", "B", "C", "D"],
      required: true,
    },

    correctAnswer: {
      type: String,
      enum: ["A", "B", "C", "D"],
      required: true,
    },

    isCorrect: {
      type: Boolean,
      required: true,
      index: true,
    },

    isAttempted: {
      type: Boolean,
      default: true,
      index: true,
    },

    // ==========================================
    // MARKING
    // ==========================================

    marksObtained: {
      type: Number,
      required: true,
      default: 0,
    },

    // ==========================================
    // TIME
    // ==========================================

    timeTaken: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ==========================================
    // BOOKMARK
    // ==========================================

    isBookmarked: {
      type: Boolean,
      default: false,
      index: true,
    },

    // ==========================================
    // DATE
    // ==========================================

    attemptedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// ==========================================
// INDEXES
// ==========================================

questionAttemptSchema.index({
  student: 1,
  attemptedAt: -1,
});

questionAttemptSchema.index({
  student: 1,
  question: 1,
});

questionAttemptSchema.index({
  student: 1,
  subject: 1,
  chapter: 1,
});

questionAttemptSchema.index({
  student: 1,
  isCorrect: 1,
});

questionAttemptSchema.index({
  student: 1,
  isBookmarked: 1,
});

questionAttemptSchema.index({
  student: 1,
  question: 1,
  isBookmarked: 1,
});

const QuestionAttempt =
  mongoose.models.QuestionAttempt ||
  mongoose.model("QuestionAttempt", questionAttemptSchema);

export default QuestionAttempt;

