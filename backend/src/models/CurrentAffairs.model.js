import mongoose from "mongoose";

const currentAffairsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "National Affairs",
        "International Affairs",
        "Indian Polity and Governance",
        "Economy",
        "Environment and Ecology",
        "Science and Technology",
        "International Relations",
        "Government Schemes",
        "Reports and Indices",
        "Supreme Court Judgments",
        "Social Issues",
        "Agriculture",
        "Internal Security",
        "Defence",
        "Important Appointments",
        "Awards and Honours",
        "Editorial Analysis"
      ],
      index: true,
    },
    summary: {
      type: String,
      required: true,
    },
    detailedExplanation: {
      type: String,
      required: true,
    },
    upscRelevance: {
      type: String,
      default: "",
    },
    prelimsFacts: {
      type: [String],
      default: [],
    },
    mainsAnalysis: {
      type: String,
      default: "",
    },
    relevantGsPaper: {
      type: String,
      enum: ["GS Paper I", "GS Paper II", "GS Paper III", "GS Paper IV", "Multiple GS Papers", "Prelims Only"],
      default: "GS Paper II",
    },
    keywords: {
      type: [String],
      default: [],
    },
    sourceName: {
      type: String,
      required: true,
      default: "The Hindu / PIB",
    },
    sourceUrl: {
      type: String,
      required: true,
    },
    isEditorial: {
      type: Boolean,
      default: false,
      index: true,
    },
    editorialDetails: {
      background: { type: String, default: "" },
      keyArguments: { type: [String], default: [] },
      challenges: { type: [String], default: [] },
      governmentPerspective: { type: String, default: "" },
      wayForward: { type: String, default: "" },
      practiceQuestions: { type: [String], default: [] }
    },
    monthYear: {
      type: String, // e.g. "2026-06"
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const CurrentAffairs = mongoose.model("CurrentAffairs", currentAffairsSchema, "currentaffairs");

export default CurrentAffairs;
