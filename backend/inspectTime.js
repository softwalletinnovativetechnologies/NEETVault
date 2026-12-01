import mongoose from "mongoose";
import dotenv from "dotenv";
import QuestionAttempt from "./src/models/questionAttempt.model.js";

dotenv.config({ path: "./.env" });

const inspectAttempts = async () => {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/neetvault");
  const attempts = await QuestionAttempt.find({}).sort({ createdAt: -1 }).limit(5).lean();
  attempts.forEach((att, idx) => {
    console.log(`Attempt ${idx + 1}: timeTaken = ${att.timeTaken}, createdAt = ${att.createdAt}`);
  });
  await mongoose.connection.close();
};

inspectAttempts();
