import mongoose from "mongoose";

const practicePackSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    subject: {
      type: String,
      enum: ["Biology", "Physics", "Chemistry"],
      required: true,
      index: true,
    },

    chapter: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    originalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    validityDays: {
      type: Number,
      required: true,
      min: 1,
      default: 30,
    },

    questionLimit: {
      type: Number,
      required: true,
      min: 1,
      default: 100,
    },

    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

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

practicePackSchema.index({
  subject: 1,
  chapter: 1,
  isActive: 1,
});

const PracticePack = mongoose.model("PracticePack", practicePackSchema);

export default PracticePack;
