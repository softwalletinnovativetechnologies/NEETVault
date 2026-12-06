import mongoose from "mongoose";
import dotenv from "dotenv";
import { isValidMCQ } from "./backend/src/utils/mcqValidation.js";

dotenv.config({ path: "./backend/.env" });

async function fixMockTests1And2() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  console.log("Connected to MongoDB for fixing Mock Test 1 and Mock Test 2.");

  const testsColl = db.collection("tests");
  const questionsColl = db.collection("questions");

  const allQuestions = await questionsColl.find({}).toArray();
  const validPool = allQuestions.filter(q => isValidMCQ(q));
  console.log(`Total valid MCQs available in database pool: ${validPool.length}`);

  const mt1Id = new mongoose.Types.ObjectId("6b13d94a4a508c093bf7374b");
  const mt2Id = new mongoose.Types.ObjectId("6b13e50acb95c4e676cc2739");
  const mt3Id = new mongoose.Types.ObjectId("6b13e52dcb95c4e676cc2745");
  const mt4Id = new mongoose.Types.ObjectId("6b13e56fcb95c4e676cc2776");

  const mt1 = await testsColl.findOne({ _id: mt1Id });
  const mt2 = await testsColl.findOne({ _id: mt2Id });
  const mt3 = await testsColl.findOne({ _id: mt3Id });
  const mt4 = await testsColl.findOne({ _id: mt4Id });

  if (!mt1 || !mt2 || !mt3 || !mt4) {
    console.error("Could not find all 4 target mock tests.");
    process.exit(1);
  }

  const reservedIds = new Set();
  [mt3, mt4].forEach(test => {
    (test.questions || []).forEach(qId => reservedIds.add(qId.toString()));
  });

  const normalizeText = (txt) => (txt || "").toLowerCase().replace(/[^a-z0-9]/g, "").trim();

  // ----------------------------------------------------
  // MOCK TEST 1 FIX
  // ----------------------------------------------------
  console.log(`\n--- Processing Mock Test 1 (${mt1._id}) ---`);
  const mt1Original = mt1.questions || [];
  const mt1ValidAssigned = [];
  const mt1NormalizedTexts = new Set();

  for (const qId of mt1Original) {
    const q = await questionsColl.findOne({ _id: new mongoose.Types.ObjectId(qId) });
    if (q && isValidMCQ(q)) {
      const norm = normalizeText(q.questionText || q.text);
      if (!mt1NormalizedTexts.has(norm)) {
        mt1ValidAssigned.push(q._id);
        mt1NormalizedTexts.add(norm);
      } else {
        console.log(`  Removing duplicate question in MT1: ${q._id}`);
      }
    } else {
      console.log(`  Removing invalid/missing question in MT1: ${qId}`);
    }
  }

  console.log(`  Valid unique questions kept in MT1: ${mt1ValidAssigned.length}`);

  while (mt1ValidAssigned.length < 15) {
    const candidate = validPool.find(q => {
      const qIdStr = q._id.toString();
      if (mt1ValidAssigned.some(id => id.toString() === qIdStr)) return false;
      if (reservedIds.has(qIdStr)) return false;
      const norm = normalizeText(q.questionText || q.text);
      if (mt1NormalizedTexts.has(norm)) return false;
      return true;
    });

    if (!candidate) {
      const fallbackCandidate = validPool.find(q => {
        const qIdStr = q._id.toString();
        if (mt1ValidAssigned.some(id => id.toString() === qIdStr)) return false;
        const norm = normalizeText(q.questionText || q.text);
        if (mt1NormalizedTexts.has(norm)) return false;
        return true;
      });
      if (!fallbackCandidate) {
        console.error("  ERROR: Not enough unique valid questions in DB for Mock Test 1!");
        process.exit(1);
      }
      mt1ValidAssigned.push(fallbackCandidate._id);
      mt1NormalizedTexts.add(normalizeText(fallbackCandidate.questionText || fallbackCandidate.text));
      console.log(`  Added replacement question to MT1: ${fallbackCandidate._id}`);
    } else {
      mt1ValidAssigned.push(candidate._id);
      mt1NormalizedTexts.add(normalizeText(candidate.questionText || candidate.text));
      console.log(`  Added replacement question to MT1: ${candidate._id}`);
    }
  }

  await testsColl.updateOne({ _id: mt1._id }, { $set: { questions: mt1ValidAssigned, updatedAt: new Date() } });
  console.log(`  Successfully updated Mock Test 1 with ${mt1ValidAssigned.length} valid unique questions.`);

  // ----------------------------------------------------
  // MOCK TEST 2 FIX
  // ----------------------------------------------------
  console.log(`\n--- Processing Mock Test 2 (${mt2._id}) ---`);
  const mt2Original = mt2.questions || [];
  const mt2ValidAssigned = [];
  const mt2NormalizedTexts = new Set();
  const mt1QuestionIdStrs = new Set(mt1ValidAssigned.map(id => id.toString()));

  for (const qId of mt2Original) {
    const q = await questionsColl.findOne({ _id: new mongoose.Types.ObjectId(qId) });
    if (q && isValidMCQ(q)) {
      const qIdStr = q._id.toString();
      if (mt1QuestionIdStrs.has(qIdStr)) {
        console.log(`  Removing cross-test duplicate with MT1 in MT2: ${qIdStr}`);
        continue;
      }
      const norm = normalizeText(q.questionText || q.text);
      if (!mt2NormalizedTexts.has(norm)) {
        mt2ValidAssigned.push(q._id);
        mt2NormalizedTexts.add(norm);
      } else {
        console.log(`  Removing duplicate question in MT2: ${q._id}`);
      }
    } else {
      console.log(`  Removing invalid/missing question in MT2: ${qId}`);
    }
  }

  console.log(`  Valid unique questions kept in MT2: ${mt2ValidAssigned.length}`);

  while (mt2ValidAssigned.length < 15) {
    const candidate = validPool.find(q => {
      const qIdStr = q._id.toString();
      if (mt1QuestionIdStrs.has(qIdStr)) return false;
      if (mt2ValidAssigned.some(id => id.toString() === qIdStr)) return false;
      if (reservedIds.has(qIdStr)) return false;
      const norm = normalizeText(q.questionText || q.text);
      if (mt2NormalizedTexts.has(norm)) return false;
      return true;
    });

    if (!candidate) {
      const fallbackCandidate = validPool.find(q => {
        const qIdStr = q._id.toString();
        if (mt1QuestionIdStrs.has(qIdStr)) return false;
        if (mt2ValidAssigned.some(id => id.toString() === qIdStr)) return false;
        const norm = normalizeText(q.questionText || q.text);
        if (mt2NormalizedTexts.has(norm)) return false;
        return true;
      });
      if (!fallbackCandidate) {
        console.error("  ERROR: Not enough unique valid questions in DB for Mock Test 2!");
        process.exit(1);
      }
      mt2ValidAssigned.push(fallbackCandidate._id);
      mt2NormalizedTexts.add(normalizeText(fallbackCandidate.questionText || fallbackCandidate.text));
      console.log(`  Added replacement question to MT2: ${fallbackCandidate._id}`);
    } else {
      mt2ValidAssigned.push(candidate._id);
      mt2NormalizedTexts.add(normalizeText(candidate.questionText || candidate.text));
      console.log(`  Added replacement question to MT2: ${candidate._id}`);
    }
  }

  await testsColl.updateOne({ _id: mt2._id }, { $set: { questions: mt2ValidAssigned, updatedAt: new Date() } });
  console.log(`  Successfully updated Mock Test 2 with ${mt2ValidAssigned.length} valid unique questions.`);

  // ----------------------------------------------------
  // FINAL VERIFICATION
  // ----------------------------------------------------
  console.log(`\n========================================`);
  console.log(`FINAL VERIFICATION ACROSS ALL TESTS:`);
  
  const finalMt1 = await testsColl.findOne({ _id: mt1._id });
  const finalMt2 = await testsColl.findOne({ _id: mt2._id });

  const verifyTest = async (testDoc) => {
    const qIds = testDoc.questions || [];
    let validCount = 0;
    const texts = new Set();
    const ids = new Set();
    for (const qId of qIds) {
      ids.add(qId.toString());
      const q = await questionsColl.findOne({ _id: new mongoose.Types.ObjectId(qId) });
      if (q && isValidMCQ(q)) {
        validCount++;
        texts.add(normalizeText(q.questionText || q.text));
      }
    }
    return {
      assigned: qIds.length,
      valid: validCount,
      uniqueIds: ids.size,
      uniqueTexts: texts.size,
      ids: qIds.map(id => id.toString())
    };
  };

  const v1 = await verifyTest(finalMt1);
  const v2 = await verifyTest(finalMt2);

  console.log(`Mock Test 1 ("${finalMt1.title}"):`);
  console.log(`- Assigned questions: ${v1.assigned}`);
  console.log(`- Valid MCQs: ${v1.valid}`);
  console.log(`- Unique questions: ${v1.uniqueIds}`);

  console.log(`Mock Test 2 ("${finalMt2.title}"):`);
  console.log(`- Assigned questions: ${v2.assigned}`);
  console.log(`- Valid MCQs: ${v2.valid}`);
  console.log(`- Unique questions: ${v2.uniqueIds}`);

  const crossDuplicates = v1.ids.filter(id => v2.ids.includes(id));
  console.log(`Cross-test duplicates between Mock Test 1 and Mock Test 2: ${crossDuplicates.length}`);

  await mongoose.disconnect();
  console.log("Database connection closed.");
}

fixMockTests1And2().catch(err => {
  console.error("Fix error:", err);
  process.exit(1);
});
