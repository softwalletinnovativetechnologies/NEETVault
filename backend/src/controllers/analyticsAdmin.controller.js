import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import AnalyticsAdminService from "../services/analyticsAdmin.service.js";

export const getAdminAnalytics = asyncHandler(async (req, res) => {
  const days = Number(req.query.days) || 30;

  const analytics = await AnalyticsAdminService.getAnalytics(days);

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Admin analytics fetched successfully.", analytics),
    );
});

export const getAdminOverview = asyncHandler(async (req, res) => {
  const data = await AnalyticsAdminService.getOverview();

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Analytics overview fetched successfully.", data),
    );
});
