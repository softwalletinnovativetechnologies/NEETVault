import mongoose from "mongoose";

const upscSyllabusSchema = new mongoose.Schema(
  {
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: true,
      index: true,
    },
    paper: {
      type: String,
      enum: ["PRELIMS_GS1", "PRELIMS_CSAT", "MAINS_ESSAY", "MAINS_GS1", "MAINS_GS2", "MAINS_GS3", "MAINS_GS4", "OPTIONAL"],
      required: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    topics: [
      {
        name: { type: String, required: true },
        description: { type: String, default: "" },
        conceptExplanation: { type: String, default: "" },
        importantFacts: [{ type: String }],
        revisionPoints: [{ type: String }],
        order: { type: Number, default: 0 },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const UPSCSyllabus = mongoose.model("UPSCSyllabus", upscSyllabusSchema);

export default UPSCSyllabus;
