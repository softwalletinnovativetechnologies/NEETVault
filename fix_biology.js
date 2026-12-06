import mongoose from "mongoose";
import dotenv from "dotenv";
import Question from "./backend/src/models/Question.model.js";

dotenv.config({ path: "./backend/.env" });

const fixBiology = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
    console.log("Connected to MongoDB for fixing Biology questions.");

    // Update all Biology practice questions to be published and active
    const result = await Question.updateMany(
      { subject: "Biology", questionType: "PRACTICE" },
      { $set: { isActive: true, isPublished: true } }
    );

    console.log(`Updated Biology questions:`, result);

    const count = await Question.countDocuments({ subject: "Biology", questionType: "PRACTICE", isActive: true, isPublished: true });
    console.log(`Verified active & published Biology count: ${count}`);

    process.exit(0);
  } catch (err) {
    console.error("Fix error:", err);
    process.exit(1);
  }
};

fixBiology();
