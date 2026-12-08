import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import PracticePaymentService from "../services/practicePayment.service.js";

// ======================================================
// CREATE PRACTICE PAYMENT ORDER
// ======================================================

export const createPracticePaymentOrder = asyncHandler(async (req, res) => {
  // --------------------------------------------------
  // AUTH CHECK
  // --------------------------------------------------

  if (!req.user?._id) {
    throw new ApiError(401, "Student authentication required.");
  }

  // --------------------------------------------------
  // BODY
  // --------------------------------------------------

  const { subject, packNumber } = req.body;

  // --------------------------------------------------
  // VALIDATE SUBJECT
  // --------------------------------------------------

  const allowedSubjects = ["Biology", "Physics", "Chemistry", "Mathematics"];

  if (!allowedSubjects.includes(subject)) {
    throw new ApiError(400, "Invalid practice subject.");
  }

  // --------------------------------------------------
  // VALIDATE PACK NUMBER
  // --------------------------------------------------

  const safePackNumber = Number(packNumber);

  if (!Number.isInteger(safePackNumber) || safePackNumber < 1) {
    throw new ApiError(400, "Invalid practice pack number.");
  }

  // --------------------------------------------------
  // CREATE RAZORPAY ORDER
  // --------------------------------------------------

  const result = await PracticePaymentService.createOrder({
    studentId: req.user._id,

    subject,

    packNumber: safePackNumber,
  });

  // --------------------------------------------------
  // RESPONSE
  // --------------------------------------------------

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        "Practice payment order created successfully.",
        result,
      ),
    );
});

// ======================================================
// VERIFY PRACTICE PAYMENT
// ======================================================

export const verifyPracticePayment = asyncHandler(async (req, res) => {
  // --------------------------------------------------
  // AUTH CHECK
  // --------------------------------------------------

  if (!req.user?._id) {
    throw new ApiError(401, "Student authentication required.");
  }

  // --------------------------------------------------
  // PAYMENT DATA
  // --------------------------------------------------

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;

  // --------------------------------------------------
  // VALIDATION
  // --------------------------------------------------

  if (!razorpay_order_id) {
    throw new ApiError(400, "Razorpay order ID is required.");
  }

  if (!razorpay_payment_id) {
    throw new ApiError(400, "Razorpay payment ID is required.");
  }

  if (!razorpay_signature) {
    throw new ApiError(400, "Razorpay payment signature is required.");
  }

  // --------------------------------------------------
  // VERIFY PAYMENT
  // --------------------------------------------------

  const result = await PracticePaymentService.verifyPayment({
    studentId: req.user._id,

    razorpay_order_id,

    razorpay_payment_id,

    razorpay_signature,
  });

  // --------------------------------------------------
  // RESPONSE
  // --------------------------------------------------

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Payment verified and practice pack unlocked successfully.",
        result,
      ),
    );
});

// ======================================================
// PAYMENT HISTORY
// ======================================================

export const getPracticePaymentHistory = asyncHandler(async (req, res) => {
  // --------------------------------------------------
  // AUTH CHECK
  // --------------------------------------------------

  if (!req.user?._id) {
    throw new ApiError(401, "Student authentication required.");
  }

  // --------------------------------------------------
  // GET PAYMENTS
  // --------------------------------------------------

  const payments = await PracticePaymentService.getPaymentHistory(req.user._id);

  // --------------------------------------------------
  // RESPONSE
  // --------------------------------------------------

  return res.status(200).json(
    new ApiResponse(200, "Practice payment history fetched successfully.", {
      payments,

      count: payments.length,
    }),
  );
});
