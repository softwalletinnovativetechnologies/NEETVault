import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import Question from "../models/Question.model.js";
import MockTest from "../models/MockTest.model.js";

export const getUPSCQuiz = asyncHandler(async (req, res) => {
  const { paperCode, subject, limit = 100 } = req.query;
  const filter = { examCode: "UPSC_CSE", isActive: true };

  if (paperCode && paperCode !== "ALL") {
    if (paperCode === "PRELIMS_PRACTICE") {
      filter.paperCode = { $in: ["UPSC_PRELIMS_GS1", "UPSC_PRELIMS_CSAT", "PRELIMS_PRACTICE", "PRELIMS_GS1", "PRELIMS_CSAT"] };
    } else {
      filter.paperCode = paperCode;
    }
  }
  if (subject && subject !== "ALL") {
    filter.subject = subject;
  }

  const count = await Question.countDocuments(filter);
  const sampleSize = Math.min(parseInt(limit) || 100, Math.max(count, 1));

  const questions = count > 0 ? await Question.aggregate([
    { $match: filter },
    { $sample: { size: sampleSize } },
  ]) : [];

  return res
    .status(200)
    .json(new ApiResponse(200, "UPSC Quiz questions retrieved", questions));
});

export const getSubjectPracticeCounts = asyncHandler(async (req, res) => {
  const { paperCode } = req.query;
  const filter = { examCode: "UPSC_CSE", isActive: true };

  if (paperCode && paperCode !== "ALL") {
    if (paperCode === "UPSC_PRELIMS_GS1" || paperCode === "GS1" || paperCode === "PRELIMS_GS1") {
      filter.paperCode = "UPSC_PRELIMS_GS1";
    } else if (paperCode === "UPSC_PRELIMS_CSAT" || paperCode === "CSAT" || paperCode === "PRELIMS_CSAT") {
      filter.paperCode = "UPSC_PRELIMS_CSAT";
    } else if (paperCode === "PRELIMS_PRACTICE") {
      filter.paperCode = { $in: ["UPSC_PRELIMS_GS1", "UPSC_PRELIMS_CSAT"] };
    } else {
      filter.paperCode = paperCode;
    }
  } else {
    filter.paperCode = { $regex: /^UPSC_PRELIMS_/ };
  }

  const counts = await Question.aggregate([
    { $match: filter },
    {
      $group: {
        _id: "$subject",
        count: { $sum: 1 }
      }
    },
    {
      $project: {
        _id: 0,
        subject: "$_id",
        count: 1
      }
    }
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, "Subject practice counts retrieved", counts));
});

export const createUPSCMockTest = asyncHandler(async (req, res) => {
  const { title, description, durationMinutes, questions, markingScheme } = req.body;

  const newMockTest = await MockTest.create({
    title,
    description,
    durationMinutes,
    questions,
    markingScheme,
    createdBy: req.user?._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, "UPSC Mock Test created", newMockTest));
});
