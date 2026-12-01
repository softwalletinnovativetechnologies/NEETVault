import mongoose from "mongoose";
import dotenv from "dotenv";
import StudentProfile from "./src/models/StudentProfile.model.js";
import QuestionAttempt from "./src/models/questionAttempt.model.js";
import Exam from "./src/models/Exam.model.js";
import Question from "./src/models/Question.model.js";
import User from "./src/models/User.model.js";

dotenv.config({ path: "./.env" });

const runDiagnostic = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/neetvault");
    console.log("=== MongoDB Connected for Diagnostic ===");

    // Find Test Student user
    const users = await User.find({ email: /test/i }).lean();
    console.log(`Found ${users.length} test users.`);

    for (const user of users) {
      console.log(`\n--- User: ${user.fullName} (${user.email}, ${user._id}) ---`);
      const profile = await StudentProfile.findOne({ user: user._id }).populate("activeExam").lean();
      if (!profile) {
        console.log("No StudentProfile found.");
        continue;
      }

      console.log("StudentProfile Active Exam:", profile.activeExam ? {
        _id: profile.activeExam._id,
        name: profile.activeExam.name,
        code: profile.activeExam.code
      } : "None");

      const attempts = await QuestionAttempt.find({ student: user._id })
        .populate("exam", "name code")
        .populate("question", "exam questionType")
        .lean();

      console.log(`Total QuestionAttempts: ${attempts.length}`);
      attempts.forEach((att, idx) => {
        console.log(`  [${idx + 1}] Attempt ID: ${att._id}`);
        console.log(`      exam field:`, att.exam);
        console.log(`      examCode:`, att.examCode);
        console.log(`      question ID:`, att.question?._id);
        console.log(`      question exam/type:`, att.question?.exam, att.questionType);
        console.log(`      createdAt:`, att.createdAt);
      });
    }

    await mongoose.connection.close();
    console.log("\n=== Diagnostic Complete ===");
  } catch (err) {
    console.error("Diagnostic Error:", err);
    process.exit(1);
  }
};

runDiagnostic();
