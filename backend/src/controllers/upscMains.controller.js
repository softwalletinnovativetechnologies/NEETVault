import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import UPSCAnswer from "../models/UPSCAnswer.model.js";
import UPSCEvaluation from "../models/UPSCEvaluation.model.js";

export const submitAnswer = asyncHandler(async (req, res) => {
  const { examinationYear, paperCode, questionId, answerContent } = req.body;
  const studentId = req.user?._id;

  const newAnswer = await UPSCAnswer.create({
    studentId,
    examinationYear,
    paperCode,
    questionId,
    answerContent,
    status: "SUBMITTED",
    submittedAt: new Date(),
  });

  return res
    .status(201)
    .json(new ApiResponse(201, "Answer submitted successfully", newAnswer));
});

export const getEvaluations = asyncHandler(async (req, res) => {
  const studentId = req.user?._id;
  
  // 1. Get all answers submitted by this student
  const answers = await UPSCAnswer.find({ studentId }).populate("questionId").sort({ createdAt: -1 });
  const answerIds = answers.map((ans) => ans._id);

  // 2. Get all evaluations corresponding to these answers
  const evaluations = await UPSCEvaluation.find({
    answerId: { $in: answerIds }
  }).populate({
    path: "answerId",
    populate: { path: "questionId" }
  });

  // 3. Create a map of answerId -> evaluation
  const evaluationMap = new Map();
  evaluations.forEach((ev) => {
    if (ev.answerId && ev.answerId._id) {
      evaluationMap.set(ev.answerId._id.toString(), ev);
    }
  });

  // 4. Build comprehensive submissions list (combining pending & evaluated)
  const submissions = answers.map((ans) => {
    const ev = evaluationMap.get(ans._id.toString());
    return {
      _id: ans._id,
      submissionId: ans._id,
      questionId: ans.questionId,
      answerContent: ans.answerContent,
      examinationYear: ans.examinationYear,
      paperCode: ans.paperCode,
      wordCount: ans.wordCount,
      submittedAt: ans.submittedAt || ans.createdAt,
      answerStatus: ans.status, // SUBMITTED, EVALUATED, etc.
      evaluationStatus: ev ? ev.evaluationStatus : (ans.status === "EVALUATED" ? "COMPLETED" : "PENDING"),
      evaluation: ev || null,
      totalScore: ev ? ev.totalScore : (ans.status === "EVALUATED" ? 0 : null),
      maxMarks: 10, // UPSC standard per question
      feedback: ev ? ev.feedback : null,
      aiFeedback: ev ? ev.aiFeedback : null,
      rubricScores: ev ? ev.rubricScores : null,
      evaluatedAt: ev ? ev.evaluatedAt : null
    };
  });

  // 5. Calculate statistics / overview
  const totalSubmitted = answers.length;
  const completedEvaluations = submissions.filter(s => s.evaluationStatus === "COMPLETED" || s.evaluationStatus === "AI_GENERATED" || s.answerStatus === "EVALUATED").length;
  const pendingEvaluations = totalSubmitted - completedEvaluations;

  const scoredSubmissions = submissions.filter(s => s.totalScore !== null && s.totalScore !== undefined);
  const totalMarksSum = scoredSubmissions.reduce((acc, s) => acc + (s.totalScore || 0), 0);
  const averageMarks = scoredSubmissions.length > 0 ? (totalMarksSum / scoredSubmissions.length).toFixed(1) : 0;
  const bestScore = scoredSubmissions.length > 0 ? Math.max(...scoredSubmissions.map(s => s.totalScore || 0)) : 0;

  // Paper-wise performance
  const paperStats = {};
  submissions.forEach(s => {
    const p = s.paperCode || "GS I";
    if (!paperStats[p]) {
      paperStats[p] = { paperCode: p, total: 0, evaluated: 0, avgScore: 0, totalScore: 0 };
    }
    paperStats[p].total += 1;
    if (s.totalScore !== null && s.totalScore !== undefined) {
      paperStats[p].evaluated += 1;
      paperStats[p].totalScore += (s.totalScore || 0);
    }
  });
  Object.keys(paperStats).forEach(p => {
    if (paperStats[p].evaluated > 0) {
      paperStats[p].avgScore = (paperStats[p].totalScore / paperStats[p].evaluated).toFixed(1);
    }
  });

  const overview = {
    totalSubmitted,
    evaluationsCompleted: completedEvaluations,
    evaluationsPending: pendingEvaluations > 0 ? pendingEvaluations : 0,
    averageMarks: Number(averageMarks),
    bestScore: Number(bestScore),
    overallPerformance: completedEvaluations > 0 ? `${averageMarks} / 10 avg` : "No completed evaluations yet",
    paperWise: Object.values(paperStats)
  };

  return res.status(200).json(new ApiResponse(200, "My evaluations and submissions retrieved successfully", {
    overview,
    submissions,
    evaluations
  }));
});

export const getEvaluationDetails = asyncHandler(async (req, res) => {
  const { answerId } = req.params;
  const studentId = req.user?._id;

  const answer = await UPSCAnswer.findOne({ _id: answerId, studentId }).populate("questionId");
  if (!answer) {
    throw new ApiError(404, "Answer submission not found or unauthorized.");
  }

  const evaluation = await UPSCEvaluation.findOne({ answerId }).populate("evaluatorId", "fullName email");

  return res.status(200).json(new ApiResponse(200, "Evaluation details fetched successfully", {
    answer,
    evaluation: evaluation || { evaluationStatus: "PENDING", message: "Evaluation is currently pending." }
  }));
});
