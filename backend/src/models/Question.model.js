import mongoose from "mongoose";

const optionSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      enum: ["A", "B", "C", "D"],
      required: true,
    },

    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

const questionSchema = new mongoose.Schema(
  {
    // ==========================================
    // QUESTION TYPE
    // ==========================================

    questionType: {
      type: String,
      enum: ["PYQ", "PRACTICE"],
      required: true,
      index: true,
    },

    // ==========================================
    // EXAM INFORMATION
    // ==========================================

    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      default: null,
      index: true,
    },
    examCode: {
      type: String,
      default: "NEET_UG",
      trim: true,
      index: true,
    },

    examYear: {
      type: Number,
      default: null,
      index: true,
    },

    paperCode: {
      type: String,
      default: "",
      trim: true,
    },

    questionNumber: {
      type: Number,
      default: null,
    },

    // ==========================================
    // SUBJECT
    // ==========================================

    subject: {
      type: String,
      required: true,
      index: true,
    },

    // ==========================================
    // CHAPTER / TOPIC
    // ==========================================

    chapter: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    topic: {
      type: String,
      default: "",
      trim: true,
    },

    // ==========================================
    // QUESTION
    // ==========================================

    questionText: {
      type: String,
      required: true,
      trim: true,
    },

    options: {
      type: [optionSchema],
      required: function() {
        return this.examCode !== 'UPSC_CSE' || (this.paperCode && this.paperCode.includes('PRELIMS'));
      },

      validate: {
        validator: function (options) {
          if (this.examCode === 'UPSC_CSE' && this.paperCode && this.paperCode.includes('MAINS')) {
            return true;
          }
          return options && options.length === 4;
        },

        message: "A question must have exactly 4 options for Prelims exams.",
      },
    },

    correctAnswer: {
      type: String,
      enum: ["A", "B", "C", "D"],
      required: function() {
        return this.examCode !== 'UPSC_CSE' || (this.paperCode && this.paperCode.includes('PRELIMS'));
      },
    },

    explanation: {
      type: String,
      default: "",
      trim: true,
    },

    // ==========================================
    // DIFFICULTY
    // ==========================================

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Medium",
      index: true,
    },

    // ==========================================
    // MARKING
    // ==========================================

    marks: {
      type: Number,
      default: 4,
    },

    negativeMarks: {
      type: Number,
      default: 1,
    },

    // ==========================================
    // PRACTICE ACCESS
    // ==========================================

    isFreePractice: {
      type: Boolean,
      default: false,
      index: true,
    },

    practicePackEligible: {
      type: Boolean,
      default: true,
      index: true,
    },

    practiceOrder: {
      type: Number,
      default: 0,
    },

    // ==========================================
    // SOURCE
    // ==========================================

    source: {
      type: String,
      default: "NEETVault",
      trim: true,
    },
    // ==========================================
    // VISUAL / PDF SOURCE
    // ==========================================

    questionImage: {
      type: String,
      default: "",
    },

    optionImages: {
      A: {
        type: String,
        default: "",
      },
      B: {
        type: String,
        default: "",
      },
      C: {
        type: String,
        default: "",
      },
      D: {
        type: String,
        default: "",
      },
    },

    sourceType: {
      type: String,
      enum: ["MANUAL", "EXCEL", "PDF", "EXCEL_PDF"],
      default: "MANUAL",
      index: true,
    },

    sourcePdf: {
      type: String,
      default: "",
    },

    sourcePage: {
      type: Number,
      default: null,
    },

    visualReference: {
      type: Boolean,
      default: false,
    },
    // ==========================================
    // STATUS
    // ==========================================

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },

    // ==========================================
    // ADMIN
    // ==========================================

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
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

questionSchema.index({
  questionType: 1,
  subject: 1,
  chapter: 1,
  isActive: 1,
});

questionSchema.index({
  questionType: 1,
  exam: 1,
  examYear: 1,
  subject: 1,
});

const Question = mongoose.model("Question", questionSchema);

export default Question;
