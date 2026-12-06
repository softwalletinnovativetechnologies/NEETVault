import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import UPSCSyllabus from "../models/UPSCSyllabus.model.js";

export const getUPSCSyllabus = asyncHandler(async (req, res) => {
  const { paper } = req.query;

  if (!paper) {
    return res.status(400).json(new ApiResponse(400, "Paper parameter is required"));
  }

  const validPapers = [
    "PRELIMS_GS1",
    "PRELIMS_CSAT",
    "MAINS_GS1",
    "MAINS_GS2",
    "MAINS_GS3",
    "MAINS_GS4",
    "MAINS_ESSAY",
    "OPTIONAL",
    "PRELIMS_PRACTICE",
    "ANSWER_WRITING",
    "MY_EVALUATIONS",
    "CURRENT_AFFAIRS"
  ];

  if (!validPapers.includes(paper)) {
    return res.status(400).json(new ApiResponse(400, "Invalid paper parameter"));
  }

  const syllabus = await UPSCSyllabus.find({
    isActive: true,
    paper: paper,
  }).sort({ subject: 1 });

  return res.status(200).json(new ApiResponse(200, "UPSC Syllabus retrieved", syllabus));
});

export const addUPSCSyllabusItem = asyncHandler(async (req, res) => {
  const { exam, paper, subject, topics } = req.body;
  const newSyllabus = await UPSCSyllabus.create({ exam, paper, subject, topics });
  return res.status(201).json(new ApiResponse(201, "UPSC Syllabus added", newSyllabus));
});
