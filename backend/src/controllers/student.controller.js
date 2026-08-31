import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import StudentService from "../services/student.service.js";

// =======================================
// CREATE STUDENT PROFILE
// =======================================

export const createProfile = asyncHandler(async (req, res) => {
  const userId = req.user?._id || req.user?.id;

  const profile = await StudentService.createProfile(userId, req.body || {});

  return res
    .status(201)
    .json(
      new ApiResponse(201, "Student profile created successfully.", profile),
    );
});

// =======================================
// GET STUDENT PROFILE
// =======================================

export const getProfile = asyncHandler(async (req, res) => {
  const userId = req.user?._id || req.user?.id;

  const profile = await StudentService.getProfile(userId);

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Student profile fetched successfully.", profile),
    );
});

// =======================================
// UPDATE STUDENT PROFILE
// =======================================

export const updateProfile = asyncHandler(async (req, res) => {
  const userId = req.user?._id || req.user?.id;

  const profile = await StudentService.updateProfile(userId, req.body || {});

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Student profile updated successfully.", profile),
    );
});
