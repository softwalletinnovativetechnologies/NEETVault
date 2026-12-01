import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import Exam from "../models/Exam.model.js";

const getAllExams = asyncHandler(async (req, res) => {
  const exams = await Exam.find({ isActive: true }).sort({ displayOrder: 1 });
  return res.status(200).json(new ApiResponse(200, "Exams retrieved successfully", exams));
});

export { getAllExams };
