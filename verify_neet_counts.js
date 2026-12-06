import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

const run = async () => {
  try {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    
    const questionSchema = new mongoose.Schema({}, { strict: false });
    const Question = mongoose.models.Question || mongoose.model("Question", questionSchema, "questions");

    const neetQuestions = await Question.find({ examCode: "NEET_UG", questionType: "PRACTICE", isActive: true }).lean();
    console.log("=== NEET_UG ACTIVE PRACTICE QUESTIONS ===");
    
    const counts = { Physics: 0, Chemistry: 0, Biology: 0 };
    neetQuestions.forEach((q, i) => {
      console.log(`[${i+1}] ID: ${q._id} | Subject: ${q.subject} | Published: ${q.isPublished} | Text: ${q.questionText?.substring(0, 40)}`);
      if (counts[q.subject] !== undefined) {
        counts[q.subject]++;
      }
    });

    console.log("Counts per subject:", counts);
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

run();
