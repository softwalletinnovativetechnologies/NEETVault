import mongoose from "mongoose";
import dotenv from "dotenv";
import Question from "./backend/src/models/Question.model.js";

dotenv.config({ path: "./backend/.env" });

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
    console.log("DB Connected successfully.");
    const docs = await Question.find({ subject: "Biology" }).lean();
    console.log(`Found ${docs.length} Biology questions in total.`);
    docs.forEach((d, idx) => {
      console.log(`[${idx+1}] ID: ${d._id} | Type: ${d.questionType} | Active: ${d.isActive} | Published: ${d.isPublished} | Exam: ${d.exam}`);
    });
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

run();
