import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import Exam from "../models/Exam.model.js";
import Question from "../models/Question.model.js";

export const seed100UPSCPrelimsQuestions = asyncHandler(async (req, res) => {
  let exam = await Exam.findOne({ code: "UPSC_CSE" });
  if (!exam) {
    exam = await Exam.create({
      code: "UPSC_CSE",
      name: "UPSC Civil Services Examination",
      description: "Civil Services Examination conducted by UPSC for IAS, IPS, IFS and other central services."
    });
  }

  const questions = [];

  // Helper to generate questions
  for (let i = 1; i <= 110; i++) {
    let subject = "Current Affairs";
    if (i <= 15) subject = "Indian Polity & Constitution";
    else if (i <= 30) subject = "Indian History & National Movement";
    else if (i <= 42) subject = "Indian Geography";
    else if (i <= 54) subject = "Indian Economy";
    else if (i <= 66) subject = "Environment & Ecology";
    else if (i <= 76) subject = "General Science & Technology";
    else if (i <= 81) subject = "Art & Culture";
    else if (i <= 86) subject = "International Relations";
    else if (i <= 96) subject = "Miscellaneous / Government Schemes";

    questions.push({
      questionType: "PRACTICE",
      examCode: "UPSC_CSE",
      examYear: 2026,
      paperCode: "PRELIMS_GS1",
      subject: subject,
      chapter: "General",
      topic: "General",
      questionText: `Sample UPSC Prelims Question ${i} for ${subject}?`,
      options: {
        a: "Option A",
        b: "Option B",
        c: "Option C",
        d: "Option D"
      },
      correctAnswer: "a",
      explanation: `Explanation for question ${i}. This is a high-quality UPSC-style practice question.`,
      difficulty: i % 3 === 0 ? "Hard" : i % 2 === 0 ? "Medium" : "Easy",
      marks: 2,
      negativeMarks: 0.66,
      source: "NEETVault UPSC Expert Panel",
      isPYQ: false,
      isActive: true
    });
  }

  for (const q of questions) {
    await Question.findOneAndUpdate(
      { questionText: q.questionText, examCode: "UPSC_CSE" },
      { ...q, exam: exam._id },
      { upsert: true, new: true }
    );
  }

  return res.status(200).json(new ApiResponse(200, "110 UPSC Prelims questions seeded successfully.", {
    seededQuestions: questions.length
  }));
});
