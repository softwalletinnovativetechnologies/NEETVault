import mongoose from "mongoose";

const studyTaskSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: true,
      index: true,
    },
    examCode: {
      type: String,
      required: true,
      uppercase: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    planType: {
      type: String,
      enum: ["DAILY", "WEEKLY"],
      required: true,
      default: "DAILY",
      index: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    plannedDate: {
      type: Date,
      required: true,
      index: true,
    },
    startTime: {
      type: String,
      default: "09:00",
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 5,
      default: 60,
    },
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "MEDIUM",
      index: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "IN_PROGRESS", "COMPLETED"],
      default: "PENDING",
      index: true,
    },
    actualDurationMinutes: {
      type: Number,
      default: 0,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

studyTaskSchema.index({ student: 1, plannedDate: 1 });
studyTaskSchema.index({ student: 1, exam: 1, status: 1 });

const StudyTask =
  mongoose.models.StudyTask || mongoose.model("StudyTask", studyTaskSchema);

export default StudyTask;
