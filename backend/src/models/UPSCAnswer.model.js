import mongoose from "mongoose";

const upscAnswerSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    examCode: {
      type: String,
      default: "UPSC_CSE",
      index: true,
    },
    examinationYear: {
      type: Number,
      required: true,
      index: true,
    },
    paperCode: {
      type: String,
      required: true,
      index: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
      index: true,
    },
    answerContent: {
      type: String,
      required: true,
      trim: true,
    },
    wordCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["DRAFT", "SUBMITTED", "EVALUATED", "RETURNED"],
      default: "DRAFT",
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

const UPSCAnswer = mongoose.model("UPSCAnswer", upscAnswerSchema);

export default UPSCAnswer;
