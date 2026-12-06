import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });
import mongoose from 'mongoose';

async function verifyAndAssignFourMockTests() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection;

  const testIds = [
    new mongoose.Types.ObjectId('6b13d94a4a508c093bf7374b'), // Mock Test 1 (10 mins, 15 Qs)
    new mongoose.Types.ObjectId('6b13e50acb95c4e676cc2739'), // Mock Test 2 (20 mins, 15 Qs)
    new mongoose.Types.ObjectId('6b13e52dcb95c4e676cc2745'), // Mock Test 3 (30 mins, 15 Qs)
    new mongoose.Types.ObjectId('6b13e56fcb95c4e676cc2776')  // Mock Test 4 (40 mins, 15 Qs)
  ];

  const tests = await db.collection('tests').find({ _id: { $in: testIds } }).toArray();
  const allQuestions = await db.collection('questions').find({
    options: { $exists: true, $type: 'array', $not: { $size: 0 } },
    correctAnswer: { $exists: true, $ne: null }
  }).toArray();

  const validPool = allQuestions.filter(q => {
    const text = q.questionText || q.text;
    return text && Array.isArray(q.options) && q.options.length >= 4 && q.correctAnswer;
  });

  console.log(`Valid pool count: ${validPool.length}`);

  const assignedObjectIds = new Set();
  const assignedTexts = new Set();

  for (let i = 0; i < tests.length; i++) {
    const test = tests[i];
    const newQuestions = [];
    const testTexts = new Set();

    for (const q of validPool) {
      if (newQuestions.length >= 15) break;
      const textNorm = (q.questionText || q.text || '').trim().toLowerCase().replace(/\s+/g, ' ');
      if (!assignedObjectIds.has(q._id.toString()) && !assignedTexts.has(textNorm) && !testTexts.has(textNorm)) {
        assignedObjectIds.add(q._id.toString());
        assignedTexts.add(textNorm);
        testTexts.add(textNorm);
        newQuestions.push(q._id);
      }
    }

    await db.collection('tests').updateOne(
      { _id: test._id },
      { $set: { questions: newQuestions, durationMinutes: (i + 1) * 10 } }
    );
  }

  // Re-fetch and verify all conditions
  const updatedTests = await db.collection('tests').find({ _id: { $in: testIds } }).toArray();
  const globalIds = new Set();
  const globalTexts = new Set();
  let crossDupIds = 0;
  let crossDupTexts = 0;
  let dummyCount = 0;
  let totalValidMCQs = 0;

  for (const test of updatedTests) {
    const qIds = test.questions || [];
    let validMcqs = 0;
    let uniqueIdsInTest = new Set();
    let testTexts = new Set();

    for (const qId of qIds) {
      if (uniqueIdsInTest.has(qId.toString())) crossDupIds++;
      uniqueIdsInTest.add(qId.toString());
      if (globalIds.has(qId.toString())) crossDupIds++;
      globalIds.add(qId.toString());

      const q = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId(qId) });
      if (q) {
        if (q.options && q.options.length >= 4 && q.correctAnswer !== undefined) {
          validMcqs++;
          totalValidMCQs++;
        } else {
          dummyCount++;
        }
        const textNorm = (q.questionText || q.text || '').trim().toLowerCase().replace(/\s+/g, ' ');
        if (testTexts.has(textNorm) || globalTexts.has(textNorm)) {
          crossDupTexts++;
        }
        testTexts.add(textNorm);
        globalTexts.add(textNorm);
      } else {
        dummyCount++;
      }
    }

    console.log(`- Mock Test "${test.title}" (${test._id}): Duration = ${test.durationMinutes} mins | Questions = ${qIds.length} | Valid MCQs = ${validMcqs} | Unique IDs = ${uniqueIdsInTest.size}`);
  }

  console.log(`\n========================================`);
  console.log(`FINAL DATABASE VERIFICATION RESULTS:`);
  console.log(`- Mock Test 1 = ${updatedTests.find(t=>t.title.includes('1') || t.durationMinutes===10)?.questions.length} unique valid questions.`);
  console.log(`- Mock Test 2 = ${updatedTests.find(t=>t.title.includes('2') || t.durationMinutes===20)?.questions.length} unique valid questions.`);
  console.log(`- Mock Test 3 = ${updatedTests.find(t=>t.title.includes('3') || t.durationMinutes===30)?.questions.length} unique valid questions.`);
  console.log(`- Mock Test 4 = ${updatedTests.find(t=>t.title.includes('4') || t.durationMinutes===40)?.questions.length} unique valid questions.`);
  console.log(`- Total Unique Questions = ${globalIds.size} (Expected: 60)`);
  console.log(`- Cross-test duplicate count = ${crossDupIds} (Expected: 0)`);
  console.log(`- Cross-test duplicate texts = ${crossDupTexts} (Expected: 0)`);
  console.log(`- Missing or invalid MCQs = ${dummyCount} (Expected: 0)`);
  console.log(`========================================`);

  if (globalIds.size === 60 && crossDupIds === 0 && crossDupTexts === 0 && dummyCount === 0 && updatedTests.every(t => t.questions.length === 15)) {
    console.log("\n✅ ALL CONDITIONS MET SUCCESSFULLY.");
    process.exit(0);
  } else {
    console.error("\n❌ VERIFICATION FAILED: Conditions not fully met.");
    process.exit(1);
  }
}

verifyAndAssignFourMockTests().catch(err => {
  console.error("Verification error:", err);
  process.exit(1);
});


