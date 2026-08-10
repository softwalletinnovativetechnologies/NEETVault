import mongoose from "mongoose";

const practicePaymentSchema = new mongoose.Schema(
  {
    // ==========================================
    // STUDENT
    // ==========================================

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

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
    // PACK
    // ==========================================

    pack: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PracticePack",
      required: true,
    },

    packNumber: {
      type: Number,
      required: true,
    },

    // ==========================================
    // AMOUNT
    // ==========================================

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    currency: {
      type: String,
      default: "INR",
    },

    // ==========================================
    // RAZORPAY ORDER
    // ==========================================

    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // ==========================================
    // RAZORPAY PAYMENT
    // ==========================================

    razorpayPaymentId: {
      type: String,
      default: null,
      index: true,
    },

    razorpaySignature: {
      type: String,
      default: null,
    },

    // ==========================================
    // STATUS
    // ==========================================

    status: {
      type: String,
      enum: ["CREATED", "PAID", "FAILED", "CANCELLED"],
      default: "CREATED",
      index: true,
    },

    // ==========================================
    // PACK UNLOCK STATUS
    // ==========================================

    packUnlocked: {
      type: Boolean,
      default: false,
    },

    unlockedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

practicePaymentSchema.index({
  student: 1,
  subject: 1,
  packNumber: 1,
});

export default mongoose.model("PracticePayment", practicePaymentSchema);
