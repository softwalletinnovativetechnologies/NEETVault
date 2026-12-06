import mongoose from "mongoose";

const paperSchema = new mongoose.Schema({
  code: { type: String, required: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ["PRELIMS", "MAINS"], required: true }
}, { _id: false });

const examSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    description: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    papers: [paperSchema]
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const Exam = mongoose.model("Exam", examSchema);

export default Exam;
