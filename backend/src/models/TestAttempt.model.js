import mongoose from "mongoose";

const testAttemptSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    mockTest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MockTest",
      index: true,
    },
    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MockTest",
      index: true,
    },
    answers: [
      {
        question: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Question",
          required: true,
        },
        selectedOption: {
          type: String,
          enum: ["A", "B", "C", "D", null],
          default: null,
        },
        isMarkedForReview: {
          type: Boolean,
          default: false,
        },
      },
    ],
    score: {
      type: Number,
      default: 0,
    },
    totalQuestions: {
      type: Number,
      default: 0,
    },
    correctAnswers: {
      type: Number,
      default: 0,
    },
    incorrectAnswers: {
      type: Number,
      default: 0,
    },
    unattemptedQuestions: {
      type: Number,
      default: 0,
    },
    timeTakenSeconds: {
      type: Number,
      default: 0,
    },
    isSubmitted: {
      type: Boolean,
      default: false,
      index: true,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Virtual or pre-save / schema methods to handle legacy references (test -> mockTest)
testAttemptSchema.pre("save", function (next) {
  if (!this.mockTest && this.test) {
    this.mockTest = this.test;
  } else if (!this.test && this.mockTest) {
    this.test = this.mockTest;
  }
  next();
});

// Unique index only on active (in-progress) attempts per student and mockTest.
// Allows multiple submitted attempts (isSubmitted: true) for the same student and mockTest.
testAttemptSchema.index(
  { student: 1, mockTest: 1 },
  { unique: true, partialFilterExpression: { isSubmitted: false } }
);

const TestAttempt = mongoose.model("TestAttempt", testAttemptSchema);

export default TestAttempt;
