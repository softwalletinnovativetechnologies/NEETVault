import mongoose from "mongoose";

const studentProfileSchema = new mongoose.Schema(
  {
    // Authentication User Reference

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    // ========================
    // Personal Information
    // ========================

    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    avatar: {
      type: String,
      default: "",
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: undefined,
    },

    dob: {
      type: Date,
    },

    // ========================
    // Academic Information
    // ========================

    currentClass: {
      type: String,
      enum: ["11th", "12th", "Dropper"],
      default: undefined,
    },

    board: {
      type: String,
      default: "",
    },

    school: {
      type: String,
      default: "",
    },

    city: {
      type: String,
      default: "",
    },

    state: {
      type: String,
      default: "",
    },

    targetYear: {
      type: Number,
    },

    // ========================
    // Preparation
    // ========================

    coaching: {
      type: Boolean,
      default: false,
    },

    preparationSince: {
      type: String,
      default: "",
    },

    studyHours: {
      type: Number,
      default: 0,
    },

    preparationLevel: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },

    strongSubject: {
      type: String,
      default: "",
    },

    weakSubject: {
      type: String,
      default: "",
    },

    // ========================
    // Goals
    // ========================

    targetScore: {
      type: Number,
      default: 720,
    },

    targetRank: {
      type: Number,
      default: 1000,
    },

    preferredLanguage: {
      type: String,
      default: "English",
    },

    dailyQuestionGoal: {
      type: Number,
      default: 100,
    },

    // ========================
    // Dashboard
    // ========================

    profileCompleted: {
      type: Boolean,
      default: false,
    },

    overallProgress: {
      type: Number,
      default: 0,
    },

    streak: {
      type: Number,
      default: 0,
    },

    totalStudyTime: {
      type: Number,
      default: 0,
    },

    questionsSolved: {
      type: Number,
      default: 0,
    },

    mockTestsAttempted: {
      type: Number,
      default: 0,
    },

    averageScore: {
      type: Number,
      default: 0,
    },

    // ========================
    // Future Features
    // ========================

    bookmarkedQuestions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Question",
      },
    ],

    completedCourses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
      },
    ],

    achievements: [
        {
          title: String,
          icon: String,
          earnedAt: Date,
        },
      ],
    enrolledExams: [
      {
        exam: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Exam",
          required: true,
        },
        enrolledAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    activeExam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      default: null,
    },
    },

  {
    timestamps: true,
    versionKey: false,
  },
);

const StudentProfile = mongoose.model("StudentProfile", studentProfileSchema);

export default StudentProfile;
