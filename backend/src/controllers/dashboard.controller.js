import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import StudentService from "../services/student.service.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const profile = await StudentService.getProfile(req.user._id);

  const dashboardData = {
    profile,

    stats: {
      questionsSolved: profile.questionsSolved,
      studyHours: profile.totalStudyTime,
      streak: profile.streak,
      mockTests: profile.mockTestsAttempted,
      progress: profile.overallProgress,
      averageScore: profile.averageScore,
    },
  };

  return res
    .status(200)
    .json(new ApiResponse(200, "Dashboard Loaded Successfully", dashboardData));
});
