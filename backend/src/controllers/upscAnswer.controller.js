import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import mongoose from "mongoose";
import UPSCAnswer from "../models/UPSCAnswer.model.js";
import Question from "../models/Question.model.js";

export const submitUPSCAnswer = asyncHandler(async (req, res) => {
  const { questionId, answerContent, examinationYear, paperCode } = req.body;

  if (!questionId || !answerContent) {
    throw new ApiError(400, "Question ID and answer content are required.");
  }

  let question = null;
  if (mongoose.Types.ObjectId.isValid(questionId)) {
    question = await Question.findById(questionId);
  } else {
    question = await Question.findOne({ $or: [{ questionCode: questionId }, { customId: questionId }] });
  }

  if (!question) {
    throw new ApiError(400, "Invalid question ID format or nonexistent question reference.");
  }

  const wordCount = answerContent.trim().split(/\s+/).length;

  const answer = await UPSCAnswer.create({
    studentId: req.user._id,
    questionId: question._id,
    answerContent,
    examinationYear: examinationYear || question.examYear || 2026,
    paperCode: paperCode || question.paperCode || "MAINS_GS1",
    wordCount,
    status: "SUBMITTED",
    submittedAt: new Date(),
  });

  return res
    .status(201)
    .json(new ApiResponse(201, "Answer submitted successfully.", answer));
});

export const getMyUPSCAnswers = asyncHandler(async (req, res) => {
  const answers = await UPSCAnswer.find({ studentId: req.user._id }).sort({
    createdAt: -1,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, "Answers fetched successfully.", answers));
});
