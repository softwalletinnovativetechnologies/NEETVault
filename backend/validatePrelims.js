import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });
import Question from "./src/models/Question.model.js";

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault";

async function validatePrelimsAPI() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB for automated validation.");

    const questions = await Question.find({ examCode: "UPSC_CSE", isActive: true });
    console.log(`Total UPSC CSE active questions found: ${questions.length}`);

    let prelimsCount = 0;
    let failed = false;

    for (const q of questions) {
      // Check if it's a Mains question
      const isMains = (q.paperCode && q.paperCode.includes("MAINS")) || q.questionType === "MAINS_PRACTICE";
      if (isMains) continue;

      prelimsCount++;
      const qId = q._id.toString();

      console.log(`\nValidating Question [${prelimsCount}] (${qId}): [${q.subject}] ${q.questionText.substring(0, 50)}...`);

      // 1. Exactly four options
      if (!Array.isArray(q.options) || q.options.length !== 4) {
        console.error(`❌ FAILED: Question ${qId} does not have exactly 4 options (has ${q.options?.length}).`);
        failed = true;
        continue;
      }

      // 2. All four options non-empty, labels A, B, C, D
      const labels = q.options.map(o => o.label);
      const expectedLabels = ["A", "B", "C", "D"];
      const hasValidLabels = expectedLabels.every(l => labels.includes(l));
      if (!hasValidLabels) {
        console.error(`❌ FAILED: Question ${qId} options labels mismatch:`, labels);
        failed = true;
      }

      for (const opt of q.options) {
        if (!opt.text || opt.text.trim() === "") {
          console.error(`❌ FAILED: Question ${qId} has empty text for option ${opt.label}`);
          failed = true;
        }
      }

      // 3. No duplicate options
      const optionTexts = q.options.map(o => o.text);
      const uniqueTexts = new Set(optionTexts);
      if (uniqueTexts.size !== 4) {
        console.error(`❌ FAILED: Question ${qId} has duplicate option texts.`);
        failed = true;
      }

      // 4. Valid correct answer matching one of options
      if (!["A", "B", "C", "D"].includes(q.correctAnswer)) {
        console.error(`❌ FAILED: Question ${qId} has invalid correctAnswer: ${q.correctAnswer}`);
        failed = true;
      }

      // 5. Valid explanation
      if (!q.explanation || q.explanation.trim() === "") {
        console.error(`❌ FAILED: Question ${qId} has missing or empty explanation.`);
        failed = true;
      }

      // 6. Correct exam code
      if (q.examCode !== "UPSC_CSE") {
        console.error(`❌ FAILED: Question ${qId} has incorrect examCode: ${q.examCode}`);
        failed = true;
      }

      console.log(`✅ PASSED: Valid MCQ with 4 options (${labels.join(",")}), Answer: ${q.correctAnswer}`);
    }

    console.log(`\n========================================`);
    console.log(`Total Prelims questions validated: ${prelimsCount}`);
    if (failed) {
      console.error(`❌ AUTOMATED VALIDATION FAILED: Some Prelims questions failed checks.`);
      process.exit(1);
    } else {
      console.log(`✅ AUTOMATED VALIDATION PASSED 100%: All ${prelimsCount} Prelims questions have exactly four valid options, correct answers, and explanations.`);
      process.exit(0);
    }
  } catch (err) {
    console.error("Validation error:", err);
    process.exit(1);
  }
}

validatePrelimsAPI();
