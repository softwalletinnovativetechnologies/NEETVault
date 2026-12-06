import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

const run = async () => {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/production_backend";
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    
    const questionSchema = new mongoose.Schema({}, { strict: false });
    const Question = mongoose.models.Question || mongoose.model("Question", questionSchema, "questions");

    // Let's check how admin service queries 35 questions.
    // In adminDashboard.service.js or question.service.js, what does admin count?
    // Let's check examCode or exam or source or subject.
    // The prompt says: "Current admin statistics: Total questions: 35, PYQs: 15, Practice: 20, Active: 34, Inactive: 1"
    // Let's find out which 35 questions make up the admin question bank.
    // Let's inspect questions where examCode is NEET_UG or exam is NEET or source is NEET or similar, or let's query all questions and see which ones match examCode: "NEET_UG" or examCode: { $ne: "UPSC_CSE" } etc.
    
    const allQ = await Question.find({}).lean();
    console.log("Total DB count:", allQ.length);

    // Filter for NEET / NEETVault (non-UPSC or specific examCode)
    const neetQuestions = allQ.filter(q => q.examCode !== "UPSC_CSE");
    console.log("Non-UPSC questions count:", neetQuestions.length);

    neetQuestions.forEach((q, i) => {
      console.log(`${i+1}. ID: ${q._id} | Type: ${q.questionType} | ExamCode: ${q.examCode} | Subject: ${q.subject} | Active: ${q.isActive} | Published: ${q.isPublished} | Text: ${q.questionText?.substring(0, 40)}`);
    });

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

run();
