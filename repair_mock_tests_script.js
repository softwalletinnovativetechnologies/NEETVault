import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });

import MockTest from "./backend/src/models/MockTest.model.js";
import Question from "./backend/src/models/Question.model.js";
import { isValidMCQ } from "./backend/src/utils/mcqValidation.js";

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

async function repairMockTests() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB for Mock Test repair.");

  const mockTests = await MockTest.find({}).populate("questions");
  console.log(`Found ${mockTests.length} mock tests to audit and repair.`);

  for (const test of mockTests) {
    console.log(`\n========================================`);
    console.log(`Inspecting Test: "${test.title}" | ID: ${test._id}`);
    
    const originalQuestions = test.questions || [];
    console.log(`Original assigned questions count: ${originalQuestions.length}`);

    // Audit before repair
    const seenIds = new Set();
    const seenTexts = new Map();
    const auditLogBefore = [];

    originalQuestions.forEach((q, idx) => {
      const pos = idx + 1;
      if (!q) {
        auditLogBefore.push({ pos, qId: null, text: null, dupId: null, dupText: null });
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

      auditLogBefore.push({ pos, qId, rawText: rawText.substring(0, 50), dupId, dupText });
      console.log(`  [Q${pos}] ID: ${qId} | Text: "${rawText.substring(0, 40)}..."${dupId ? ' [DUP ID]' : ''}${dupText ? ' [DUP CONTENT]' : ''}`);
    });

    // Now repair: filter unique by ID AND unique by normalized questionText, ensuring valid MCQ
    const uniqueQuestionsMap = new Map(); // normalizedText -> question doc
    const uniqueIdsSet = new Set();
    const validUniqueList = [];

    // First pass: collect valid unique questions from current test
    for (const q of originalQuestions) {
      if (!q) continue;
      if (!isValidMCQ(q)) continue;

      const qId = q._id.toString();
      const normText = normalizeText(q.questionText);

      if (!uniqueIdsSet.has(qId) && !uniqueQuestionsMap.has(normText)) {
        uniqueIdsSet.add(qId);
        uniqueQuestionsMap.set(normText, q);
        validUniqueList.push(q._id);
      }
    }

    console.log(`After deduplicating existing assigned questions: ${validUniqueList.length} valid unique questions.`);

    // If we need 15 questions (or up to original length if original was 15)
    const targetCount = 15;
    if (validUniqueList.length < targetCount) {
      console.log(`Need more questions to reach ${targetCount}. Fetching eligible pool from DB...`);
      
      // Fetch all active valid questions in DB (or matching test exam if test.exam exists)
      const query = { isActive: true };
      if (test.exam) {
        query.exam = test.exam;
      }

      const allDbQuestions = await Question.find(query);
      const eligiblePool = allDbQuestions.filter(q => isValidMCQ(q));

      for (const q of eligiblePool) {
        if (validUniqueList.length >= targetCount) break;

        const qId = q._id.toString();
        const normText = normalizeText(q.questionText);

        if (!uniqueIdsSet.has(qId) && !uniqueQuestionsMap.has(normText)) {
          uniqueIdsSet.add(qId);
          uniqueQuestionsMap.set(normText, q);
          validUniqueList.push(q._id);
        }
      }
    }

    // Ensure we take exactly 15 (or as many as available up to 15)
    const finalQuestionsToAssign = validUniqueList.slice(0, targetCount);

    if (finalQuestionsToAssign.length < 15) {
      console.warn(`WARNING: Could only gather ${finalQuestionsToAssign.length} unique valid questions for test "${test.title}".`);
    }

    test.questions = finalQuestionsToAssign;
    await test.save();
    console.log(`Successfully repaired and saved test "${test.title}" with ${test.questions.length} unique questions.`);

    // Audit after repair
    const refreshedTest = await MockTest.findById(test._id).populate("questions");
    console.log(`Audit After Repair for "${test.title}":`);
    const finalSeenIds = new Set();
    const finalSeenTexts = new Set();
    refreshedTest.questions.forEach((q, idx) => {
      const pos = idx + 1;
      const qId = q._id.toString();
      const normText = normalizeText(q.questionText);
      const isIdDup = finalSeenIds.has(qId);
      const isTextDup = finalSeenTexts.has(normText);
      finalSeenIds.add(qId);
      finalSeenTexts.add(normText);
      console.log(`  [Q${pos}] ID: ${qId} | Text: "${(q.questionText || '').substring(0, 40)}..."${isIdDup ? ' [FAIL: DUP ID]' : ''}${isTextDup ? ' [FAIL: DUP TEXT]' : ' [OK]'}`);
    });
  }

  await mongoose.disconnect();
  console.log("\nAll mock tests audited and repaired successfully.");
}

repairMockTests().catch(err => {
  console.error("Error during repair:", err);
  process.exit(1);
});
