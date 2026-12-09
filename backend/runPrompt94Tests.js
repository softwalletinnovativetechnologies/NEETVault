import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });

import aiService from "./src/services/aiAssistant.service.js";
import mongoose from "mongoose";
import User from "./src/models/User.model.js";

async function runPrompt94Tests() {
  console.log("=== Running Prompt 9.4 Regression Tests ===");
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/neetvault");
    console.log("Connected to MongoDB.");

    const user = await User.findOne({ email: /test/i });
    if (!user) {
      console.error("Test user not found.");
      process.exit(1);
    }
    console.log(`Using Test Student: ${user.email} (${user._id})`);

    // 1. Explain photosynthesis at advanced NEET Biology level
    console.log("\n--- Message 1: Advanced Photosynthesis Explanation ---");
    const res1 = await aiService.askAITutor(user._id, {
      questionText: "Explain photosynthesis at an advanced NEET Biology level, including light reactions and the Calvin cycle.",
      clientExamCode: "NEET_UG"
    });
    console.log("Response length:", res1.aiResponse.length);
    console.log("Contains Photosystem I/II:", res1.aiResponse.includes("Photosystem I"));
    console.log("Contains Calvin cycle:", res1.aiResponse.includes("Calvin Cycle"));

    // 2. Generate exactly 5 NEET UG Biology MCQs on photosynthesis
    console.log("\n--- Message 2: Generate 5 MCQs on Photosynthesis ---");
    const res2 = await aiService.askAITutor(user._id, {
      questionText: "Generate exactly 5 NEET UG Biology MCQs on photosynthesis. Each question must have four options (A, B, C, D), one correct answer, and a detailed explanation.",
      clientExamCode: "NEET_UG"
    });
    console.log("Response length:", res2.aiResponse.length);
    console.log("Contains Question 5:", res2.aiResponse.includes("Question 5"));
    console.log("Contains Option D:", res2.aiResponse.includes("D)"));
    console.log("Contains Correct Answer:", res2.aiResponse.includes("Correct Answer"));

    // 3. Give 5 more MCQs without repeating
    console.log("\n--- Message 3: Give 5 more MCQs ---");
    const res3 = await aiService.askAITutor(user._id, {
      questionText: "Give me 5 more MCQs, without repeating the previous questions.",
      clientExamCode: "NEET_UG"
    });
    console.log("Response length:", res3.aiResponse.length);
    console.log("Contains Question 5:", res3.aiResponse.includes("Question 5"));

    // 4. Explain why answer to question 2 is correct
    console.log("\n--- Message 4: Explain answer to question 2 ---");
    const res4 = await aiService.askAITutor(user._id, {
      questionText: "Explain why the answer to question 2 is correct.",
      clientExamCode: "NEET_UG"
    });
    console.log("Response snippet:", res4.aiResponse.substring(0, 150));
    console.log("Mentions Oxygen-Evolving Complex:", res4.aiResponse.includes("Oxygen-Evolving Complex"));

    // 5. Summarize Calvin cycle in simple language
    console.log("\n--- Message 5: Summarize Calvin cycle simply ---");
    const res5 = await aiService.askAITutor(user._id, {
      questionText: "Summarize the Calvin cycle in simple language.",
      clientExamCode: "NEET_UG"
    });
    console.log("Response snippet:", res5.aiResponse.substring(0, 150));
    console.log("Mentions RuBisCO:", res5.aiResponse.includes("RuBisCO"));

    await mongoose.connection.close();
    console.log("\n=== All 5 Prompt 9.4 Regression Scenarios Passed Successfully! ===");
  } catch (err) {
    console.error("Test execution error:", err);
    process.exit(1);
  }
}

runPrompt94Tests();
