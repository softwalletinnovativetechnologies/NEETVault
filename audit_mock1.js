import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });

import MockTest from "./backend/src/models/MockTest.model.js";
import Question from "./backend/src/models/Question.model.js";

const MONGO_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault";

function normalizeText(text) {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/<[^>]*>?/gm, "") // remove HTML tags
    .replace(/^(\d+[\.\)]\s*)+/, "") // remove leading question numbers like "1." or "1)"
    .replace(/\s+/g, " ") // collapse whitespace
    .trim();
}

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  const mockTests = await MockTest.find({}).populate("questions");
  console.log(`Found ${mockTests.length} mock tests in total.`);

  for (const test of mockTests) {
    console.log(`\n----------------------------------------`);
    console.log(`MockTest Title: "${test.title}" | ID: ${test._id}`);
    console.log(`Exam: ${test.exam}`);
    console.log(`Total questions assigned: ${test.questions?.length || 0}`);

    const seenIds = new Set();
    const seenTexts = new Map();

    test.questions.forEach((q, idx) => {
      const pos = idx + 1;
      if (!q) {
        console.log(`  [Q${pos}] NULL / Missing question reference!`);
        return;
      }
      const qId = q._id.toString();
      const rawText = q.questionText || "";
      const normText = normalizeText(rawText);

      let dupId = seenIds.has(qId) ? qId : null;
      let dupText = seenTexts.has(normText) ? seenTexts.get(normText) : null;

      seenIds.add(qId);
      if (!dupText) {
        seenTexts.set(normText, qId);
      }

      console.log(`  [Q${pos}] ID: ${qId} | Text snippet: "${rawText.substring(0, 40)}..."`);
      if (dupId) console.log(`      *** DUPLICATE ID detected! Matches previous ID ***`);
      if (dupText) console.log(`      *** DUPLICATE CONTENT detected! Matches Q with ID ${dupText} ***`);
    });
  }

  await mongoose.disconnect();
}

run().catch(err => {
  console.error("Error running audit:", err);
  process.exit(1);
});
