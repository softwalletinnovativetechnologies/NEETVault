import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import Question from "../models/Question.model.js";

export const getUPSCQuestions = asyncHandler(async (req, res) => {
  const { paperCode, subject, chapter, difficulty, limit = 20, page = 1 } = req.query;
  
  const filter = {
    examCode: "UPSC_CSE",
    isActive: true
  };

  if (paperCode && paperCode !== "ALL") {
    if (paperCode === "UPSC_PRELIMS_GS1" || paperCode === "GS1" || paperCode === "PRELIMS_GS1") {
      filter.paperCode = "UPSC_PRELIMS_GS1";
    } else if (paperCode === "UPSC_PRELIMS_CSAT" || paperCode === "CSAT" || paperCode === "PRELIMS_CSAT") {
      filter.paperCode = "UPSC_PRELIMS_CSAT";
    } else if (paperCode === "PRELIMS_PRACTICE") {
      filter.paperCode = { $in: ["UPSC_PRELIMS_GS1", "UPSC_PRELIMS_CSAT"] };
    } else {
      filter.paperCode = paperCode;
    }
  } else {
    // Exclude Mains questions if no specific paperCode or ALL is requested for Prelims endpoint
    filter.paperCode = { $regex: /^UPSC_PRELIMS_/ };
  }
  if (subject && subject !== "ALL") {
    filter.subject = subject;
  }
  if (chapter && chapter !== "ALL") {
    filter.chapter = chapter;
  }
  if (difficulty && difficulty !== "ALL") {
    filter.difficulty = difficulty;
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const questions = await Question.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .lean();

  // Validate 4 options for Prelims
  const validatedQuestions = questions.map(q => {
    if (q.paperCode && q.paperCode.includes("PRELIMS")) {
      if (!q.options || q.options.length !== 4 || !q.correctAnswer) {
        console.error(`Question ${q._id} has invalid options count or missing answer: ${q.options?.length || 0}, Answer: ${q.correctAnswer}`);
      }
    }
    return q;
  });

  const total = await Question.countDocuments(filter);

  return res.status(200).json(new ApiResponse(200, "Questions retrieved", {
    questions: validatedQuestions,
    total,
    page: parseInt(page),
    limit: parseInt(limit)
  }));
});
