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
    .replace(/<[^>]*>?/gm, "")
    .replace(/^(\d+[\.\)]\s*)+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function run() {
  await mongoose.connect(MONGO_URI);
  const mockTests = await MockTest.find({}).populate("questions");
  
  for (const test of mockTests) {
    console.log(`\n========================================`);
    console.log(`Test: "${test.title}" | ID: ${test._id} | Exam: ${test.exam}`);
    console.log(`Total questions: ${test.questions?.length || 0}`);

    const seenIds = new Set();
    const seenTexts = new Map();

    test.questions.forEach((q, idx) => {
      const pos = idx + 1;
      if (!q) {
        console.log(`  [Q${pos}] NULL`);
        return;
      }
      const qId = q._id.toString();
      const rawText = q.questionText || "";
      const normText = normalizeText(rawText);

      const dupId = seenIds.has(qId) ? qId : null;
      const dupText = seenTexts.has(normText) ? seenTexts.get(normText) : null;

      seenIds.add(qId);
      if (!seenTexts.has(normText)) {
        seenTexts.set(normText, qId);
      }

      console.log(`  [Q${pos}] ID: ${qId} | Text: "${rawText.substring(0, 45)}..."${dupId ? ' [DUP ID]' : ''}${dupText ? ' [DUP TEXT]' : ''}`);
    });
  }
  await mongoose.disconnect();
}

run().catch(console.error);
