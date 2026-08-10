import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import Razorpay from "razorpay";

import PracticePack from "../models/PracticePack.js";
import PracticePayment from "../models/PracticePayment.js";

import PracticeAccessService from "./practiceAccess.service.js";
import ApiError from "../utils/ApiError.js";

// ======================================================
// LOAD ENVIRONMENT VARIABLES
// ======================================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// practicePayment.service.js
//        ↓
// src/services
//        ↓ ../../
// backend
//        ↓
// .env

dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});

// ======================================================
// DEBUG ENVIRONMENT
// ======================================================

console.log("======================================");
console.log("RAZORPAY ENV CHECK");
console.log(
  "RAZORPAY_KEY_ID:",
  process.env.RAZORPAY_KEY_ID ? "LOADED" : "MISSING",
);
console.log(
  "RAZORPAY_KEY_SECRET:",
  process.env.RAZORPAY_KEY_SECRET ? "LOADED" : "MISSING",
);
console.log("======================================");

// ======================================================
// VALIDATE RAZORPAY CONFIG
// ======================================================

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  console.error("❌ Razorpay configuration missing.");

  console.error("Please check backend/.env for:");

  console.error("RAZORPAY_KEY_ID=...");

  console.error("RAZORPAY_KEY_SECRET=...");

  throw new Error("Razorpay configuration is missing. Check backend/.env");
}

// ======================================================
// RAZORPAY INSTANCE
// ======================================================

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ======================================================
// ALLOWED SUBJECTS
// ======================================================

const ALLOWED_SUBJECTS = ["Biology", "Physics", "Chemistry"];

// ======================================================
// PRACTICE PAYMENT SERVICE
// ======================================================

class PracticePaymentService {
  // ======================================================
  // CREATE RAZORPAY ORDER
  // ======================================================

  async createOrder({ studentId, subject, packNumber }) {
    console.log("");
    console.log("======================================");
    console.log("CREATE PRACTICE PAYMENT ORDER");
    console.log("======================================");

    console.log("Student:", studentId);

    console.log("Subject:", subject);

    console.log("Requested Pack:", packNumber);

    // ==================================================
    // AUTHENTICATION
    // ==================================================

    if (!studentId) {
      throw new ApiError(401, "Student authentication required.");
    }

    // ==================================================
    // SUBJECT VALIDATION
    // ==================================================

    if (!ALLOWED_SUBJECTS.includes(subject)) {
      throw new ApiError(400, "Invalid subject.");
    }

    // ==================================================
    // GET / CREATE ACCESS
    // ==================================================

    const access = await PracticeAccessService.getOrCreateAccess({
      studentId,
      subject,
    });

    if (!access) {
      throw new ApiError(404, "Practice access not found.");
    }

    if (access.status !== "ACTIVE") {
      throw new ApiError(403, "Practice access is not active.");
    }

    console.log("Current Pack:", access.currentPack);

    console.log("Unlocked Questions:", access.unlockedQuestions);

    console.log("Questions Attempted:", access.questionsAttempted);

    // ==================================================
    // CALCULATE NEXT PACK
    // ==================================================

    const nextPackNumber = Number(access.currentPack || 0) + 1;

    console.log("Next Pack:", nextPackNumber);

    // ==================================================
    // VALIDATE REQUESTED PACK
    // ==================================================

    if (packNumber !== undefined && packNumber !== null) {
      const requestedPackNumber = Number(packNumber);

      if (!Number.isFinite(requestedPackNumber)) {
        throw new ApiError(400, "Invalid pack number.");
      }

      if (requestedPackNumber !== nextPackNumber) {
        throw new ApiError(400, `Please purchase Pack ${nextPackNumber}.`);
      }
    }

    // ==================================================
    // FIND PRACTICE PACK
    // ==================================================

    const pack = await PracticePack.findOne({
      subject,
      packNumber: nextPackNumber,
      isActive: true,
    });

    // ==================================================
    // PACK NOT FOUND
    // ==================================================

    if (!pack) {
      console.error("======================================");

      console.error("❌ PRACTICE PACK NOT FOUND");

      console.error({
        subject,
        packNumber: nextPackNumber,
        isActive: true,
      });

      // Debug available packs
      const availablePacks = await PracticePack.find({
        subject,
      })
        .select("name subject packNumber questionLimit sellingPrice isActive")
        .sort({
          packNumber: 1,
        })
        .lean();

      console.error("Available packs:", availablePacks);

      console.error("======================================");

      throw new ApiError(
        404,
        `Practice Pack ${nextPackNumber} is not available for ${subject}.`,
      );
    }

    console.log("Pack Found:", {
      id: pack._id,
      name: pack.name,
      subject: pack.subject,
      packNumber: pack.packNumber,
      questionLimit: pack.questionLimit,
      sellingPrice: pack.sellingPrice,
      isActive: pack.isActive,
    });

    // ==================================================
    // PRICE VALIDATION
    // ==================================================

    const amount = Number(pack.sellingPrice);

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new ApiError(400, "Invalid practice pack price.");
    }

    // ==================================================
    // CHECK EXISTING CREATED ORDER
    // ==================================================

    const existingPayment = await PracticePayment.findOne({
      student: studentId,
      subject,
      packNumber: nextPackNumber,
      status: "CREATED",
    }).sort({
      createdAt: -1,
    });

    if (existingPayment && existingPayment.razorpayOrderId) {
      console.log(
        "Using existing Razorpay order:",
        existingPayment.razorpayOrderId,
      );

      return {
        paymentId: existingPayment._id,

        orderId: existingPayment.razorpayOrderId,

        amount,

        amountInPaise: Math.round(amount * 100),

        currency: "INR",

        pack: {
          id: pack._id,
          name: pack.name,
          packNumber: pack.packNumber,
          questionLimit: pack.questionLimit,
          sellingPrice: pack.sellingPrice,
        },

        razorpayKey: process.env.RAZORPAY_KEY_ID,
      };
    }

    // ==================================================
    // CREATE RECEIPT
    // ==================================================

    const receipt = `practice_${String(studentId).slice(
      -8,
    )}_${subject}_${nextPackNumber}_${Date.now()}`;

    // ==================================================
    // CREATE RAZORPAY ORDER
    // ==================================================

    console.log("Creating Razorpay order...");

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(amount * 100),

      currency: "INR",

      receipt,

      notes: {
        studentId: String(studentId),

        subject,

        packNumber: String(nextPackNumber),
      },
    });

    console.log("✅ Razorpay order created:", razorpayOrder.id);

    // ==================================================
    // SAVE PAYMENT RECORD
    // ==================================================

    const payment = await PracticePayment.create({
      student: studentId,

      subject,

      pack: pack._id,

      packNumber: nextPackNumber,

      amount,

      currency: "INR",

      razorpayOrderId: razorpayOrder.id,

      status: "CREATED",
    });

    console.log("✅ Payment record created:", payment._id);

    // ==================================================
    // RESPONSE
    // ==================================================

    return {
      paymentId: payment._id,

      orderId: razorpayOrder.id,

      amount,

      amountInPaise: razorpayOrder.amount,

      currency: "INR",

      pack: {
        id: pack._id,

        name: pack.name,

        packNumber: pack.packNumber,

        questionLimit: pack.questionLimit,

        sellingPrice: pack.sellingPrice,
      },

      razorpayKey: process.env.RAZORPAY_KEY_ID,
    };
  }

  // ======================================================
  // VERIFY PAYMENT
  // ======================================================

  async verifyPayment({
    studentId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  }) {
    console.log("");
    console.log("======================================");
    console.log("VERIFY PRACTICE PAYMENT");
    console.log("======================================");

    if (!studentId) {
      throw new ApiError(401, "Student authentication required.");
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new ApiError(400, "Incomplete Razorpay payment details.");
    }

    // ==================================================
    // FIND PAYMENT
    // ==================================================

    const payment = await PracticePayment.findOne({
      razorpayOrderId: razorpay_order_id,

      student: studentId,
    }).populate("pack");

    if (!payment) {
      throw new ApiError(404, "Practice payment not found.");
    }

    // ==================================================
    // DUPLICATE PAYMENT PROTECTION
    // ==================================================

    if (payment.status === "PAID" && payment.packUnlocked) {
      const access = await PracticeAccessService.getOrCreateAccess({
        studentId,
        subject: payment.subject,
      });

      return {
        success: true,

        alreadyProcessed: true,

        payment,

        access,
      };
    }

    // ==================================================
    // GENERATE SIGNATURE
    // ==================================================

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    // ==================================================
    // VERIFY SIGNATURE
    // ==================================================

    if (generatedSignature !== razorpay_signature) {
      payment.status = "FAILED";

      await payment.save();

      throw new ApiError(400, "Payment signature verification failed.");
    }

    console.log("✅ Razorpay signature verified.");

    // ==================================================
    // FETCH PAYMENT FROM RAZORPAY
    // ==================================================

    const razorpayPayment = await razorpay.payments.fetch(razorpay_payment_id);

    console.log("Razorpay payment status:", razorpayPayment.status);

    // ==================================================
    // PAYMENT CAPTURE CHECK
    // ==================================================

    if (razorpayPayment.status !== "captured") {
      throw new ApiError(400, "Payment has not been captured yet.");
    }

    // ==================================================
    // AMOUNT VERIFICATION
    // ==================================================

    const expectedAmount = Math.round(Number(payment.amount) * 100);

    if (Number(razorpayPayment.amount) !== expectedAmount) {
      payment.status = "FAILED";

      await payment.save();

      throw new ApiError(400, "Payment amount verification failed.");
    }

    // ==================================================
    // SAVE PAYMENT DETAILS
    // ==================================================

    payment.razorpayPaymentId = razorpay_payment_id;

    payment.razorpaySignature = razorpay_signature;

    payment.status = "PAID";

    // ==================================================
    // UNLOCK NEXT PACK
    // ==================================================

    console.log("Unlocking practice pack...");

    const result = await PracticeAccessService.unlockNextPack({
      studentId,

      subject: payment.subject,

      purchaseId: String(payment._id),

      amount: Number(payment.amount),
    });

    // ==================================================
    // MARK PACK UNLOCKED
    // ==================================================

    payment.packUnlocked = true;

    payment.unlockedAt = new Date();

    await payment.save();

    console.log("✅ Practice pack unlocked.");

    console.log("New unlocked questions:", result.access?.unlockedQuestions);

    // ==================================================
    // RESPONSE
    // ==================================================

    return {
      success: true,

      payment: {
        id: payment._id,

        orderId: payment.razorpayOrderId,

        paymentId: payment.razorpayPaymentId,

        amount: payment.amount,

        status: payment.status,
      },

      pack: result.pack,

      access: result.access,
    };
  }

  // ======================================================
  // PAYMENT HISTORY
  // ======================================================

  async getPaymentHistory(studentId) {
    if (!studentId) {
      throw new ApiError(401, "Student authentication required.");
    }

    return PracticePayment.find({
      student: studentId,
    })
      .populate("pack", "name packNumber questionLimit sellingPrice")
      .sort({
        createdAt: -1,
      })
      .lean();
  }
}

// ======================================================
// EXPORT
// ======================================================

export default new PracticePaymentService();
