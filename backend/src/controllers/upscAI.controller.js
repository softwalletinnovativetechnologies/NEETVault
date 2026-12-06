import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import UPSCAnswer from "../models/UPSCAnswer.model.js";
import UPSCEvaluation from "../models/UPSCEvaluation.model.js";

// Mock AI service for demonstration
const generateAIFeedback = async (content) => {
  return `AI Analysis: The answer covers the core concepts well. Consider adding more examples related to current events to improve the score. Word count: ${content.split(/\s+/).length}.`;
};

export const requestAIFeedback = asyncHandler(async (req, res) => {
  const { answerId } = req.body;

  if (!answerId) {
    throw new ApiError(400, "Answer ID is required.");
  }

  const answer = await UPSCAnswer.findById(answerId);
  if (!answer) {
    throw new ApiError(404, "Answer not found.");
  }

  const aiFeedback = await generateAIFeedback(answer.answerContent);

  // Update or create evaluation with AI feedback
  let evaluation = await UPSCEvaluation.findOne({ answerId });
  if (!evaluation) {
    evaluation = await UPSCEvaluation.create({
      answerId,
      aiFeedback,
      evaluationStatus: "AI_GENERATED",
    });
  } else {
    evaluation.aiFeedback = aiFeedback;
    evaluation.evaluationStatus = "AI_GENERATED";
    await evaluation.save();
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "AI feedback generated successfully.", evaluation));
});
