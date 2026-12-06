import mongoose from "mongoose";

const upscOptionalSubjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    paperI: {
      type: String,
      required: true,
    },
    paperII: {
      type: String,
      required: true,
    },
    syllabus: [
      {
        paper: { type: String, enum: ["PAPER_I", "PAPER_II"], required: true },
        topics: [
          {
            name: { type: String, required: true },
            description: { type: String, default: "" },
            order: { type: Number, default: 0 },
          },
        ],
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

const UPSCOptionalSubject = mongoose.model("UPSCOptionalSubject", upscOptionalSubjectSchema);

export default UPSCOptionalSubject;
