import mongoose from "mongoose";

const practicePackSchema = new mongoose.Schema(
  {
    // ==========================================
    // SUBJECT
    // ==========================================

    subject: {
      type: String,
      enum: ["Biology", "Physics", "Chemistry"],
      required: true,
      index: true,
    },

    // ==========================================
    // PACK NUMBER
    // ==========================================

    packNumber: {
      type: Number,
      required: true,
      min: 1,
    },

    // ==========================================
    // PACK NAME
    // ==========================================

    name: {
      type: String,
      required: true,
      trim: true,
    },

    // ==========================================
    // QUESTIONS ADDED BY THIS PACK
    // ==========================================

    questionLimit: {
      type: Number,
      required: true,
      min: 1,
    },

    // ==========================================
    // PRICE
    // ==========================================

    sellingPrice: {
      type: Number,
      required: true,
      min: 1,
    },

    // ==========================================
    // ACTIVE
    // ==========================================

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    // ==========================================
    // FEATURED
    // ==========================================

    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// One pack number per subject
practicePackSchema.index(
  {
    subject: 1,
    packNumber: 1,
  },
  {
    unique: true,
  },
);

export default mongoose.model("PracticePack", practicePackSchema);
