import AIAssistantService from "../services/aiAssistant.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

export const getAIInsights = asyncHandler(async (req, res) => {
  const insights = await AIAssistantService.getLearningAssistantInsights(req.user._id);
  return res.status(200).json(new ApiResponse(200, "AI learning assistant insights fetched successfully.", insights));
});

export const askAITutor = asyncHandler(async (req, res) => {
  const result = await AIAssistantService.askAITutor(req.user._id, req.body);
  return res.status(200).json(new ApiResponse(200, "AI tutor response generated successfully.", result));
});
