import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

const run = async () => {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";
    console.log("Connecting to:", uri);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    
    const questionSchema = new mongoose.Schema({}, { strict: false });
    const Question = mongoose.models.Question || mongoose.model("Question", questionSchema, "questions");

    const questions = await Question.find({}).lean();
    console.log("Total questions:", questions.length);
    questions.forEach((q, i) => {
      console.log(`${i+1}. ID: ${q._id} | Type: ${q.questionType} | ExamCode: ${q.examCode} | Subject: ${q.subject} | Active: ${q.isActive} | Published: ${q.isPublished} | Text: ${q.questionText?.substring(0, 40)}`);
    });
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

run();
