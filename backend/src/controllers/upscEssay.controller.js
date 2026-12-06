import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import UPSCAnswer from "../models/UPSCAnswer.model.js";

import UPSCSyllabus from "../models/UPSCSyllabus.model.js";

export const getEssaySyllabus = asyncHandler(async (req, res) => {
  const syllabus = await UPSCSyllabus.findOne({ paper: "MAINS_ESSAY" });
  return res.status(200).json(new ApiResponse(200, "Essay syllabus retrieved", syllabus));
});

export const getEssayTopics = asyncHandler(async (req, res) => {
  // Assuming essay topics are stored as questions with paperCode 'MAINS_ESSAY'
  const topics = await UPSCAnswer.find({ paperCode: "MAINS_ESSAY" }).distinct("questionId");
  return res.status(200).json(new ApiResponse(200, "Essay topics retrieved", topics));
});

export const submitEssay = asyncHandler(async (req, res) => {
  const { questionId, answerContent, isDraft } = req.body;
  const studentId = req.user?._id;

  const essay = await UPSCAnswer.findOneAndUpdate(
    { studentId, questionId, paperCode: "MAINS_ESSAY" },
    {
      answerContent,
      status: isDraft ? "DRAFT" : "SUBMITTED",
      submittedAt: isDraft ? null : new Date(),
      updatedAt: new Date(),
    },
    { upsert: true, new: true }
  );

  return res.status(201).json(new ApiResponse(201, isDraft ? "Essay draft saved" : "Essay submitted", essay));
});

export const getEssaySubmissions = asyncHandler(async (req, res) => {
  const studentId = req.user?._id;
  const submissions = await UPSCAnswer.find({ studentId, paperCode: "MAINS_ESSAY" });
  return res.status(200).json(new ApiResponse(200, "Essay submissions retrieved", submissions));
});
