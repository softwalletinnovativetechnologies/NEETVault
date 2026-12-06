import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import UPSCEvaluation from "../models/UPSCEvaluation.model.js";
import UPSCAnswer from "../models/UPSCAnswer.model.js";

export const evaluateUPSCAnswer = asyncHandler(async (req, res) => {
  const { answerId, rubricScores, totalScore, feedback, aiFeedback } = req.body;

  if (!answerId || !rubricScores || totalScore === undefined) {
    throw new ApiError(400, "Answer ID, rubric scores, and total score are required.");
  }

  const answer = await UPSCAnswer.findById(answerId);
  if (!answer) {
    throw new ApiError(404, "Answer not found.");
  }

  const evaluation = await UPSCEvaluation.create({
    answerId,
    evaluatorId: req.user._id,
    rubricScores,
    totalScore,
    feedback,
    aiFeedback,
    evaluationStatus: "COMPLETED",
    evaluatedAt: new Date(),
  });

  answer.status = "EVALUATED";
  await answer.save();

  return res
    .status(201)
    .json(new ApiResponse(201, "Answer evaluated successfully.", evaluation));
});

export const getEvaluationByAnswerId = asyncHandler(async (req, res) => {
  const { answerId } = req.params;

  const evaluation = await UPSCEvaluation.findOne({ answerId });
  if (!evaluation) {
    throw new ApiError(404, "Evaluation not found.");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Evaluation fetched successfully.", evaluation));
});
