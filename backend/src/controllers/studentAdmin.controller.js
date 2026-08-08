import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import StudentAdminService from "../services/studentAdmin.service.js";

// =====================================================
// GET STUDENTS
// =====================================================

export const getStudents = asyncHandler(async (req, res) => {
  const result = await StudentAdminService.getStudents(req.query);

  return res
    .status(200)
    .json(new ApiResponse(200, "Students fetched successfully.", result));
});

// =====================================================
// GET SINGLE STUDENT
// =====================================================

export const getStudentById = asyncHandler(async (req, res) => {
  const student = await StudentAdminService.getStudentById(req.params.id);

  return res
    .status(200)
    .json(new ApiResponse(200, "Student fetched successfully.", student));
});

// =====================================================
// UPDATE STUDENT
// =====================================================

export const updateStudent = asyncHandler(async (req, res) => {
  const result = await StudentAdminService.updateStudent(
    req.params.id,
    req.body,
  );

  return res
    .status(200)
    .json(new ApiResponse(200, "Student updated successfully.", result));
});

// =====================================================
// UPDATE STATUS
// =====================================================

export const updateStudentStatus = asyncHandler(async (req, res) => {
  const student = await StudentAdminService.updateStudentStatus(
    req.params.id,
    req.body.status,
  );

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Student status updated successfully.", student),
    );
});

// =====================================================
// DELETE STUDENT
// =====================================================

export const deleteStudent = asyncHandler(async (req, res) => {
  const result = await StudentAdminService.deleteStudent(req.params.id);

  return res
    .status(200)
    .json(new ApiResponse(200, "Student deleted successfully.", result));
});

// =====================================================
// STATISTICS
// =====================================================

export const getStudentStats = asyncHandler(async (req, res) => {
  const stats = await StudentAdminService.getStudentStats();

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Student statistics fetched successfully.", stats),
    );
});
