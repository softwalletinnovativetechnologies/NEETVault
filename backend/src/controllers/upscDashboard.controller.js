import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import StudentService from "../services/student.service.js";
import QuestionAttempt from "../models/questionAttempt.model.js";
import UPSCAnswer from "../models/UPSCAnswer.model.js";
import UPSCEvaluation from "../models/UPSCEvaluation.model.js";

export const getUPSCDashboard = asyncHandler(async (req, res) => {
  const studentId = req.user?._id;

  if (!studentId) {
    return res.status(401).json({
      success: false,
      message: "Student authentication required.",
    });
  }

  // Fetch student profile
  const profile = await StudentService.getProfile(studentId);
  
  // Fetch UPSC specific attempts
  const upscAttempts = await QuestionAttempt.find({
    student: studentId,
    examCode: "UPSC_CSE"
  }).lean();

  // Fetch UPSC answers/evaluations
  const upscAnswers = await UPSCAnswer.find({ studentId }).lean();
  const answerIds = upscAnswers.map(a => a._id);
  const evaluations = await UPSCEvaluation.find({ answerId: { $in: answerIds } }).lean();

  // Calculate stats
  const questionsAttempted = upscAttempts.length;
  const correctAnswers = upscAttempts.filter(a => a.isCorrect).length;
  const accuracy = questionsAttempted > 0 ? ((correctAnswers / questionsAttempted) * 100).toFixed(1) : 0;
  
  const totalAnswers = upscAnswers.length;
  const evaluatedAnswers = upscAnswers.filter(a => a.status === "EVALUATED").length;

  const dashboardData = {
    profile: {
      fullName: profile.fullName,
      email: profile.email
    },
    stats: {
      questionsAttempted,
      accuracy: Number(accuracy),
      totalAnswersSubmitted: totalAnswers,
      evaluationsCompleted: evaluatedAnswers,
      pendingEvaluations: totalAnswers - evaluatedAnswers
    }
  };

  return res
    .status(200)
    .json(new ApiResponse(200, "UPSC Dashboard Loaded Successfully", dashboardData));
});
