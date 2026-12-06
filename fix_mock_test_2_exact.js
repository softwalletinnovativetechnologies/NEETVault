import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

async function fixMockTest2Physics() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
  const db = mongoose.connection.db;

  console.log("Connected to MongoDB to populate Mock Test 2 with genuine NEET UG Physics questions.");

  const testsColl = db.collection("tests");
  const questionsColl = db.collection("questions");

  const mt2Id = new mongoose.Types.ObjectId("6b13e50acb95c4e676cc2739");
  const mt2 = await testsColl.findOne({ _id: mt2Id });

  if (!mt2) {
    console.error("Mock Test 2 not found!");
    process.exit(1);
  }

  // Find Mock Test 1 to avoid overlapping question IDs if possible
  const mt1Id = new mongoose.Types.ObjectId("6b13d94a4a508c093bf7374b");
  const mt1 = await testsColl.findOne({ _id: mt1Id });
  const mt1QIds = new Set((mt1 && mt1.questions ? mt1.questions : []).map(id => id.toString()));

  // Find genuine NEET UG Physics questions (strictly excluding JEE Advanced placeholders, dummy templates, etc.)
  const candidatePhysics = await questionsColl.find({
    subject: /physics/i,
    questionText: { 
      $not: /(JEE Advanced|Advanced Option|Complex variables|NEET Unique Mock|Placeholder)/i 
    },
    'options.3': { $exists: true }
  }).toArray();

  console.log(`Found ${candidatePhysics.length} candidate genuine Physics questions in database.`);

  const selectedQuestions = [];
  const selectedTexts = new Set();
  const selectedIds = new Set();

  // Helper to validate basic MCQ structure
  const isValid = (q) => {
    if (!q || !q.questionText || typeof q.questionText !== "string" || q.questionText.trim() === "") return false;
    if (!q.options || !Array.isArray(q.options) || q.options.length !== 4) return false;
    for (const opt of q.options) {
      const text = typeof opt === "string" ? opt : (opt && opt.text);
      if (!text || typeof text !== "string" || text.trim() === "") return false;
    }
    const ans = q.correctAnswer;
    if (!ans || !["A", "B", "C", "D"].includes(String(ans).trim().toUpperCase())) return false;
    return true;
  };

  // Pass 1: Try to get questions not in Mock Test 1, valid, and unique text
  for (const q of candidatePhysics) {
    if (selectedQuestions.length < 15 && isValid(q) && !mt1QIds.has(q._id.toString()) && !selectedTexts.has(q.questionText) && !selectedIds.has(q._id.toString())) {
      selectedQuestions.push(q._id);
      selectedTexts.add(q.questionText);
      selectedIds.add(q._id.toString());
    }
  }

  // Pass 2: If we still need more, take any valid unique physics question from candidate pool
  for (const q of candidatePhysics) {
    if (selectedQuestions.length < 15 && isValid(q) && !selectedTexts.has(q.questionText) && !selectedIds.has(q._id.toString())) {
      selectedQuestions.push(q._id);
      selectedTexts.add(q.questionText);
      selectedIds.add(q._id.toString());
    }
  }

  console.log(`Selected ${selectedQuestions.length} unique valid NEET Physics questions for Mock Test 2.`);

  if (selectedQuestions.length < 15) {
    console.error("ERROR: Not enough genuine NEET Physics questions found in database!");
    process.exit(1);
  }

  await testsColl.updateOne(
    { _id: mt2Id },
    { $set: { questions: selectedQuestions, updatedAt: new Date() } }
  );

  console.log("Successfully updated Mock Test 2 with 15 genuine NEET Physics MCQs.");

  // Final verification
  const finalMt2 = await testsColl.findOne({ _id: mt2Id });
  console.log(`\n========================================`);
  console.log(`MOCK TEST 2 FINAL VERIFICATION:`);
  console.log(`- Title: ${finalMt2.title}`);
  console.log(`- Assigned questions count: ${finalMt2.questions.length}`);

  let validCount = 0;
  const verifyIds = new Set();
  const verifyTexts = new Set();

  for (let i = 0; i < finalMt2.questions.length; i++) {
    const qId = finalMt2.questions[i];
    verifyIds.add(qId.toString());
    const q = await questionsColl.findOne({ _id: qId });
    if (!q) {
      console.log(`  [${i+1}] QID ${qId}: NOT FOUND IN DB ❌`);
      continue;
    }
    verifyTexts.add(q.questionText);
    const has4 = q.options && q.options.length === 4;
    const isAdv = /JEE Advanced/i.test(q.questionText);
    if (has4 && !isAdv) {
      validCount++;
      console.log(`  [${i+1}] ✅ ${q.questionText.substring(0, 70)}... [Correct: ${q.correctAnswer}]`);
    } else {
      console.log(`  [${i+1}] ❌ Invalid: ${q.questionText.substring(0, 50)}... (Is JEE Advanced: ${isAdv})`);
    }
  }

  console.log(`- Valid NEET UG MCQs: ${validCount}/15`);
  console.log(`- Unique question IDs: ${verifyIds.size}/15`);
  console.log(`- Unique question texts: ${verifyTexts.size}/15`);
  console.log(`- Zero JEE Advanced placeholders: ${!Array.from(verifyTexts).some(t => /JEE Advanced/i.test(t)) ? 'PASS ✅' : 'FAIL ❌'}`);

  if (finalMt2.questions.length === 15 && validCount === 15 && verifyIds.size === 15 && verifyTexts.size === 15) {
    console.log(`\n✅ SUCCESS: Mock Test 2 is fully repaired and verified!`);
  } else {
    console.error(`\n❌ VERIFICATION FAILED`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

fixMockTest2Physics().catch(err => {
  console.error("Error repairing Mock Test 2:", err);
  process.exit(1);
});

