import mongoose from "mongoose";

const studentPracticeAccessSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    scope: {
      type: String,
      enum: ["CHAPTER", "SUBJECT"],
      required: true,
    },

    subject: {
      type: String,
      enum: ["Biology", "Physics", "Chemistry"],
      required: true,
    },

    chapter: {
      type: String,
      default: "",
    },

    // Payment
    paymentId: {
      type: String,
      default: "",
    },

    orderId: {
      type: String,
      default: "",
    },

    amountPaid: {
      type: Number,
      required: true,
    },

    currency: {
      type: String,
      default: "INR",
    },

    status: {
      type: String,
      enum: ["active", "expired", "cancelled"],
      default: "active",
      index: true,
    },

    purchasedAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

studentPracticeAccessSchema.index({
  student: 1,
  subject: 1,
  chapter: 1,
  status: 1,
});

const StudentPracticeAccess = mongoose.model(
  "StudentPracticeAccess",
  studentPracticeAccessSchema,
);

export default StudentPracticeAccess;
