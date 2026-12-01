import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import StudentProfile from "../models/StudentProfile.model.js";
import Exam from "../models/Exam.model.js";

const enrollInExam = asyncHandler(async (req, res) => {
  const { examId } = req.body;
  const studentProfile = await StudentProfile.findOne({ user: req.user._id });

  if (!studentProfile) {
    return res.status(404).json(new ApiResponse(404, "Student profile not found"));
  }

  const exam = await Exam.findById(examId);
  if (!exam || !exam.isActive) {
    return res.status(400).json(new ApiResponse(400, "Invalid or inactive exam"));
  }

  const isAlreadyEnrolled = studentProfile.enrolledExams.some(
    (e) => e.exam.toString() === examId
  );

  if (isAlreadyEnrolled) {
    return res.status(400).json(new ApiResponse(400, "Already enrolled in this exam"));
  }

  studentProfile.enrolledExams.push({ exam: examId });
  
  if (!studentProfile.activeExam) {
    studentProfile.activeExam = examId;
  }

  await studentProfile.save();

  return res.status(200).json(new ApiResponse(200, "Successfully enrolled in exam", studentProfile));
});

const getEnrolledExams = asyncHandler(async (req, res) => {
  const studentProfile = await StudentProfile.findOne({ user: req.user._id }).populate("enrolledExams.exam");
  
  if (!studentProfile) {
    return res.status(404).json(new ApiResponse(404, "Student profile not found"));
  }

  return res.status(200).json(new ApiResponse(200, "Enrolled exams retrieved", studentProfile.enrolledExams));
});

const setActiveExam = asyncHandler(async (req, res) => {
  const { examId } = req.body;
  const studentProfile = await StudentProfile.findOne({ user: req.user._id });

  if (!studentProfile) {
    return res.status(404).json(new ApiResponse(404, "Student profile not found"));
  }

  const isEnrolled = studentProfile.enrolledExams.some(
    (e) => e.exam.toString() === examId
  );

  if (!isEnrolled) {
    return res.status(403).json(new ApiResponse(403, "Not enrolled in this exam"));
  }

  studentProfile.activeExam = examId;
  await studentProfile.save();

  return res.status(200).json(new ApiResponse(200, "Active exam updated", { activeExam: studentProfile.activeExam }));
});

export { enrollInExam, getEnrolledExams, setActiveExam };
