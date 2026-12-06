import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

const run = async () => {
  try {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    
    const questionSchema = new mongoose.Schema({}, { strict: false });
    const Question = mongoose.models.Question || mongoose.model("Question", questionSchema, "questions");

    const practiceQuestions = await Question.find({ questionType: "PRACTICE" }).lean();
    console.log("=== ALL 20 PRACTICE QUESTIONS DETAILED ===");
    practiceQuestions.forEach((q, i) => {
      console.log(`[${i+1}] ID: ${q._id}`);
      console.log(`    Subject: ${q.subject}`);
      console.log(`    ExamCode: ${q.examCode || 'undefined'}`);
      console.log(`    Exam (ObjectId): ${q.exam || 'undefined'}`);
      console.log(`    Active: ${q.isActive} | Published: ${q.isPublished}`);
      console.log(`    Text: ${q.questionText?.substring(0, 50)}`);
      console.log(`    ---`);
    });

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

run();
