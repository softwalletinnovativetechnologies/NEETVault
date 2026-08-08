import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import AdminDashboardService from "../services/adminDashboard.service.js";

export const getAdminDashboard = asyncHandler(async (req, res) => {
  const dashboard = await AdminDashboardService.getDashboard();

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Admin Dashboard Loaded Successfully", dashboard),
    );
});
