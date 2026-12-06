import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import Question from "../models/Question.model.js";
import UPSCSyllabus from "../models/UPSCSyllabus.model.js";

export const adminAddQuestion = asyncHandler(async (req, res) => {
  const { questionText, options, correctAnswer, explanation, examType, paperCode, isPYQ, year } = req.body;

  if (!options || options.length !== 4) {
    return res.status(400).json(new ApiResponse(400, "Exactly four options are required."));
  }

  const question = await Question.create({
    questionText,
    options,
    correctAnswer,
    explanation,
    examType,
    paperCode,
    isPYQ,
    year
  });

  return res.status(201).json(new ApiResponse(201, "Question added successfully", question));
});

export const adminUpdateSyllabus = asyncHandler(async (req, res) => {
  const { syllabusId, topics } = req.body;
  const syllabus = await UPSCSyllabus.findByIdAndUpdate(syllabusId, { topics }, { new: true });
  return res.status(200).json(new ApiResponse(200, "Syllabus updated", syllabus));
});
