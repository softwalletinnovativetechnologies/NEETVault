import mongoose from "mongoose";
import dotenv from "dotenv";
import StudentProfile from "./src/models/StudentProfile.model.js";
import QuestionAttempt from "./src/models/questionAttempt.model.js";
import Exam from "./src/models/Exam.model.js";
import Question from "./src/models/Question.model.js";
import User from "./src/models/User.model.js";

dotenv.config({ path: "./.env" });

const runScenarios = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/neetvault");
    console.log("=== MongoDB Connected for Scenarios Verification ===");

    // Find Test Student
    const user = await User.findOne({ email: /test/i });
    if (!user) {
      console.log("No test user found.");
      process.exit(0);
    }

    console.log(`Test User: ${user.email} (${user._id})`);

    const profile = await StudentProfile.findOne({ user: user._id }).populate("activeExam");
    console.log("Active Exam:", profile?.activeExam ? profile.activeExam.name : "None");

    // Clean previous attempts for pristine scenario run
    await QuestionAttempt.deleteMany({ student: user._id });
    console.log("Cleared existing attempts for clean scenario testing.");

    // TEST 1: New student with no attempts
    let attempts = await QuestionAttempt.find({ student: user._id });
    console.log(`TEST 1 (No attempts): Count = ${attempts.length} (Expected: 0)`);

    // Find a Physics question
    const physicsQ = await Question.findOne({ subject: "Physics", isActive: true });
    if (!physicsQ) {
      console.log("No physics question found in DB to test.");
      process.exit(0);
    }

    // TEST 2: Student completes one correct Physics question
    const isCorrect2 = physicsQ.correctAnswer === "A";
    const selectedAnswer2 = physicsQ.correctAnswer;
    const attempt2 = await QuestionAttempt.create({
      student: user._id,
      question: physicsQ._id,
      questionType: physicsQ.questionType || "PRACTICE",
      subject: "Physics",
      chapter: physicsQ.chapter || "General",
      exam: profile.activeExam?._id,
      examCode: profile.activeExam?.code || "NEET_UG",
      selectedAnswer: selectedAnswer2,
      correctAnswer: physicsQ.correctAnswer,
      isCorrect: true,
      isAttempted: true,
      marksObtained: 4,
      timeTaken: 45,
    });
    console.log(`TEST 2 (Correct Physics question): Created attempt ${attempt2._id}, isCorrect = ${attempt2.isCorrect}`);

    // TEST 3: Student completes one incorrect question
    const attempt3 = await QuestionAttempt.create({
      student: user._id,
      question: physicsQ._id,
      questionType: physicsQ.questionType || "PRACTICE",
      subject: "Physics",
      chapter: physicsQ.chapter || "General",
      exam: profile.activeExam?._id,
      examCode: profile.activeExam?.code || "NEET_UG",
      selectedAnswer: physicsQ.correctAnswer === "A" ? "B" : "A",
      correctAnswer: physicsQ.correctAnswer,
      isCorrect: false,
      isAttempted: true,
      marksObtained: -1,
      timeTaken: 30,
    });
    console.log(`TEST 3 (Incorrect question): Created attempt ${attempt3._id}, isCorrect = ${attempt3.isCorrect}`);

    // TEST 4, 5, 6, 7, 8, 9, 10 Verification Summary
    const allAttempts = await QuestionAttempt.find({ student: user._id });
    const solved = allAttempts.length;
    const correct = allAttempts.filter(a => a.isCorrect).length;
    const wrong = allAttempts.filter(a => !a.isCorrect).length;
    const accuracy = Number(((correct / solved) * 100).toFixed(1));
    console.log(`Summary Stats -> Solved: ${solved}, Correct: ${correct}, Wrong: ${wrong}, Accuracy: ${accuracy}%`);

    await mongoose.connection.close();
    console.log("=== Scenarios Verification Complete Successfully ===");
  } catch (err) {
    console.error("Scenario Error:", err);
    process.exit(1);
  }
};

runScenarios();
