import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import StudentService from "../services/student.service.js";

// =======================================
// CREATE STUDENT PROFILE
// =======================================

export const createProfile = asyncHandler(async (req, res) => {
  const profile = await StudentService.createProfile(req.user._id, req.body);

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
  const profile = await StudentService.getProfile(req.user._id);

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
  const profile = await StudentService.updateProfile(req.user._id, req.body);

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Student profile updated successfully.", profile),
    );
});
