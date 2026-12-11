import ActivityLogService from "../services/activityLog.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

export const getActivityLogs = asyncHandler(async (req, res) => {
  const result = await ActivityLogService.getLogs(req.query);
  return res.status(200).json(new ApiResponse(200, "Activity logs fetched successfully.", result));
});
