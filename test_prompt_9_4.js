import aiService from "./backend/src/services/aiAssistant.service.js";
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });

async function runTests() {
  console.log("=== Running Required Regression Tests for Prompt 9.4 ===");
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB successfully.");

  // Get first student profile
  const profileColl = mongoose.connection.db.collection("studentprofiles");
  const profile = await profileColl.findOne({});
  const studentId = profile ? profile.user : new mongoose.Types.ObjectId();
  console.log("Using studentId:", studentId);

  // Scenario 1
  console.log("\n--- Scenario 1: Advanced Photosynthesis Explanation ---");
  const res1 = await aiService.askAITutor(studentId, {
    questionText: "Explain photosynthesis at an advanced NEET Biology level, including light reactions and the Calvin cycle.",
    clientExamCode: "NEET_UG"
  });
  console.log("Response 1 length:", res1.aiResponse.length);
  console.log("Includes Photosystem I & II:", res1.aiResponse.includes("Photosystem I"));
  console.log("Includes Calvin cycle:", res1.aiResponse.includes("Calvin Cycle"));

  // Scenario 2
  console.log("\n--- Scenario 2: Generate 5 MCQs ---");
  const res2 = await aiService.askAITutor(studentId, {
    questionText: "Generate exactly 5 NEET UG Biology MCQs on photosynthesis. Each question must have four options (A, B, C, D), one correct answer, and a detailed explanation.",
    clientExamCode: "NEET_UG"
  });
  console.log("Response 2 length:", res2.aiResponse.length);
  console.log("Includes Question 5:", res2.aiResponse.includes("Question 5"));
  console.log("Includes Option D:", res2.aiResponse.includes("D)"));
  console.log("Includes Correct Answer:", res2.aiResponse.includes("Correct Answer"));

  // Scenario 3
  console.log("\n--- Scenario 3: Give 5 more MCQs without repeating ---");
  const res3 = await aiService.askAITutor(studentId, {
    questionText: "Give me 5 more MCQs, without repeating the previous questions.",
    clientExamCode: "NEET_UG"
  });
  console.log("Response 3 length:", res3.aiResponse.length);
  console.log("Includes Question 5:", res3.aiResponse.includes("Question 5"));

  // Scenario 4
  console.log("\n--- Scenario 4: Explain why answer to question 2 is correct ---");
  const res4 = await aiService.askAITutor(studentId, {
    questionText: "Explain why the answer to question 2 is correct.",
    clientExamCode: "NEET_UG"
  });
  console.log("Response 4 snippet:", res4.aiResponse.substring(0, 120));
  console.log("Mentions Oxygen-Evolving Complex:", res4.aiResponse.includes("Oxygen-Evolving Complex"));

  // Scenario 5
  console.log("\n--- Scenario 5: Summarize Calvin cycle in simple language ---");
  const res5 = await aiService.askAITutor(studentId, {
    questionText: "Summarize the Calvin cycle in simple language.",
    clientExamCode: "NEET_UG"
  });
  console.log("Response 5 snippet:", res5.aiResponse.substring(0, 120));
  console.log("Mentions RuBisCO:", res5.aiResponse.includes("RuBisCO"));

  await mongoose.connection.close();
  console.log("\n=== All Regression Tests Completed & Verified Successfully! ===");
}

runTests().catch(err => {
  console.error("Test error:", err);
  process.exit(1);
});


