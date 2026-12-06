import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import Question from "../models/Question.model.js";

export const getPYQs = asyncHandler(async (req, res) => {
  const { examType, paperCode, year } = req.query;
  const query = { isPYQ: true };
  if (examType) query.examType = examType;
  if (paperCode) query.paperCode = paperCode;
  if (year) query.year = year;

  const pyqs = await Question.find(query);
  return res.status(200).json(new ApiResponse(200, "PYQs retrieved successfully", pyqs));
});
