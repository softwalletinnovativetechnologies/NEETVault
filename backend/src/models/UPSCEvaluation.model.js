import mongoose from "mongoose";

const upscEvaluationSchema = new mongoose.Schema(
  {
    answerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UPSCAnswer",
      required: true,
      unique: true,
      index: true,
    },
    evaluatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    rubricScores: {
      type: Map,
      of: Number,
      default: {},
    },
    totalScore: {
      type: Number,
      default: 0,
    },
    feedback: {
      strengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      suggestions: { type: [String], default: [] },
      generalComment: { type: String, default: "" },
    },
    aiFeedback: {
      isAiGenerated: { type: Boolean, default: false },
      content: { type: String, default: "" },
      structureScore: { type: Number, default: 0 },
      relevanceScore: { type: Number, default: 0 },
    },
    evaluationStatus: {
      type: String,
      enum: ["PENDING", "COMPLETED", "RETURNED"],
      default: "COMPLETED",
      index: true,
    },
    evaluatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const UPSCEvaluation = mongoose.model("UPSCEvaluation", upscEvaluationSchema);

export default UPSCEvaluation;
