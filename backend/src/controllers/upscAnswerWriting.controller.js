import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import UPSCAnswer from "../models/UPSCAnswer.model.js";

export const submitAnswer = asyncHandler(async (req, res) => {
  const { questionId, answerContent, paperCode } = req.body;
  const studentId = req.user?._id;

  const answer = await UPSCAnswer.create({
    studentId,
    questionId,
    answerContent,
    paperCode,
    status: "SUBMITTED",
    submittedAt: new Date(),
  });

  return res.status(201).json(new ApiResponse(201, "Answer submitted successfully", answer));
});

export const getAnswerHistory = asyncHandler(async (req, res) => {
  const studentId = req.user?._id;
  const answers = await UPSCAnswer.find({ studentId }).sort({ submittedAt: -1 });
  return res.status(200).json(new ApiResponse(200, "Answer history retrieved", answers));
});
