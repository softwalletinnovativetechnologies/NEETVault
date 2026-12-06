import mongoose from "mongoose";
import Question from "./backend/src/models/Question.model.js";

async function investigate() {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/neetvault", { serverSelectionTimeoutMS: 5000 });
    const questions = await Question.find({ examCode: "UPSC_CSE" }).lean();
    console.log(`TOTAL_UPSC_QUESTIONS:${questions.length}`);

    questions.forEach((q, index) => {
      console.log(`Q${index + 1}|ID:${q._id}|paperCode:${q.paperCode}|paper:${q.paper}|subject:${q.subject}|type:${q.questionType}|active:${q.isActive}|published:${q.isPublished}|text:${q.questionText?.substring(0, 40)}`);
    });

    await mongoose.disconnect();
  } catch (err) {
    console.error("Error:", err.message);
  }
}

investigate();
