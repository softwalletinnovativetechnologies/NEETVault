import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

const run = async () => {
  try {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    
    const questionSchema = new mongoose.Schema({}, { strict: false });
    const Question = mongoose.models.Question || mongoose.model("Question", questionSchema, "questions");

    const allQ = await Question.find({}).lean();
    
    // Breakdown by:
    // - Exam code
    // - Subject
    // - Question type (PYQ/PRACTICE)
    // - Active status
    // - Published status

    const byExamCode = {};
    const bySubject = {};
    const byQuestionType = {};
    const byActiveStatus = {};
    const byPublishedStatus = {};

    allQ.forEach(q => {
      const exam = q.examCode || "undefined";
      byExamCode[exam] = (byExamCode[exam] || 0) + 1;

      const subj = q.subject || "undefined";
      bySubject[subj] = (bySubject[subj] || 0) + 1;

      const qType = q.questionType || "undefined";
      byQuestionType[qType] = (byQuestionType[qType] || 0) + 1;

      const act = String(q.isActive);
      byActiveStatus[act] = (byActiveStatus[act] || 0) + 1;

      const pub = String(q.isPublished);
      byPublishedStatus[pub] = (byPublishedStatus[pub] || 0) + 1;
    });

    console.log("=== BREAKDOWN OF 35 QUESTIONS ===");
    console.log("By Exam Code:", byExamCode);
    console.log("By Subject:", bySubject);
    console.log("By Question Type:", byQuestionType);
    console.log("By Active Status:", byActiveStatus);
    console.log("By Published Status:", byPublishedStatus);

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

run();
