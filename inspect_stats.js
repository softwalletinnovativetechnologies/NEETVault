import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

const run = async () => {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/production_backend";
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    
    const questionSchema = new mongoose.Schema({}, { strict: false });
    const Question = mongoose.models.Question || mongoose.model("Question", questionSchema, "questions");

    const allQ = await Question.find({}).lean();
    
    // Let's see what examCodes or sources or fields exist across all questions
    const examCodes = {};
    const sources = {};
    const questionTypes = {};
    const subjects = {};

    allQ.forEach(q => {
      examCodes[q.examCode] = (examCodes[q.examCode] || 0) + 1;
      sources[q.source] = (sources[q.source] || 0) + 1;
      questionTypes[q.questionType] = (questionTypes[q.questionType] || 0) + 1;
      subjects[q.subject] = (subjects[q.subject] || 0) + 1;
    });

    console.log("ExamCodes:", examCodes);
    console.log("Sources:", sources);
    console.log("QuestionTypes:", questionTypes);
    console.log("Subjects:", subjects);

    // Let's see which 35 questions correspond to admin statistics:
    // Total questions: 35, PYQs: 15, Practice: 20, Active: 34, Inactive: 1
    // Let's query adminDashboard service or check how adminDashboard gets its counts.
    const adminDashboardServicePath = "./backend/src/services/adminDashboard.service.js";
    console.log("---");
    
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

run();
