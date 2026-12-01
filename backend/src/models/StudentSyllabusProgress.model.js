import mongoose from "mongoose";

const studentSyllabusProgressSchema = new mongoose.Schema(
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
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Topic",
      required: true,
      index: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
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

// One progress record per student + exam + topic
studentSyllabusProgressSchema.index({ student: 1, exam: 1, topic: 1 }, { unique: true });

const StudentSyllabusProgress = mongoose.model("StudentSyllabusProgress", studentSyllabusProgressSchema);

export default StudentSyllabusProgress;
