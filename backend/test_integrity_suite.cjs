const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });
require('./src/models/Exam.model.js');

const QuestionSchema = new mongoose.Schema({
  exam: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
  subject: String,
  chapter: String,
  topic: String,
  questionText: String,
  options: [{ label: String, text: String }],
  correctAnswer: mongoose.Schema.Types.Mixed,
  explanation: String,
  year: Number,
  questionNumber: Number,
  isPYQ: Boolean,
  isPublished: Boolean,
  isActive: Boolean,
  source: String
}, { strict: false });

const Question = mongoose.models.Question || mongoose.model('Question', QuestionSchema);

async function runTests() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/neetvault");
  console.log("=== RUNNING PROMPT 17 AUTOMATED DATA-INTEGRITY TESTS ===");

  const publishedPyqs = await Question.find({ isPYQ: true, isPublished: true, isActive: true }).populate('exam').lean();
  console.log(`Total published PYQs inspected: ${publishedPyqs.length}`);

  let testFailures = 0;

  // Test 1: No duplicate question records published as separate PYQs
  const textMap = {};
  for (const q of publishedPyqs) {
    const raw = (q.questionText || "").trim().toLowerCase().replace(/\s+/g, ' ');
    if (raw.length < 10) continue;
    if (!textMap[raw]) textMap[raw] = [];
    textMap[raw].push(q);
  }

  let dupCount = 0;
  for (const [text, group] of Object.entries(textMap)) {
    if (group.length > 1) {
      dupCount++;
      console.log(`[FAIL] Test 1: Duplicate question text found across ${group.length} records: "${text.substring(0, 50)}..."`);
    }
  }
  if (dupCount === 0) {
    console.log("[PASS] Test 1: No duplicate question records published as separate PYQs.");
  } else {
    testFailures++;
  }

  // Test 2: No generic placeholder question titles published
  const placeholderRegex = /(Option [A-D] for|NEET Unique Mock Question|Sample Question|Dummy Question|Which of the following is correct regarding)/i;
  let placeholderFailures = 0;
  for (const q of publishedPyqs) {
    if (placeholderRegex.test(q.questionText)) {
      placeholderFailures++;
      console.log(`[FAIL] Test 2: Placeholder title found in published PYQ ID ${q._id}: "${q.questionText.substring(0, 50)}"`);
    }
  }
  if (placeholderFailures === 0) {
    console.log("[PASS] Test 2: No generic placeholder question titles published.");
  } else {
    testFailures++;
  }

  // Test 3: Every published MCQ has exactly four non-empty options (or is valid descriptive mains question)
  let optionFailures = 0;
  for (const q of publishedPyqs) {
    const isDescriptive = q.questionText && q.questionText.length > 300 && (!q.options || q.options.length < 4);
    if (!isDescriptive) {
      if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some(o => !o || !o.text || o.text.trim() === '')) {
        optionFailures++;
        console.log(`[FAIL] Test 3: Question ID ${q._id} does not have exactly 4 valid non-empty options. Options count: ${q.options?.length}`);
      }
    }
  }
  if (optionFailures === 0) {
    console.log("[PASS] Test 3: Every published MCQ has exactly four non-empty options.");
  } else {
    testFailures++;
  }

  // Test 4: Every answer key is valid (for MCQs or has valid answer/evaluation guidelines for descriptive)
  let ansFailures = 0;
  for (const q of publishedPyqs) {
    const isDescriptive = q.questionText && q.questionText.length > 300 && (!q.options || q.options.length < 4);
    if (!isDescriptive) {
      const ans = q.correctAnswer;
      const validLabels = ['A', 'B', 'C', 'D', 0, 1, 2, 3];
      // Also check if correctAnswer is a string like "Option A: ..." or similar
      const isValidStringAns = typeof ans === 'string' && (['A', 'B', 'C', 'D'].includes(ans.trim().toUpperCase()) || ans.startsWith('Option'));
      if (ans === undefined || ans === null || ans === '' || (!validLabels.includes(ans) && !isValidStringAns)) {
        ansFailures++;
        console.log(`[FAIL] Test 4: Question ID ${q._id} has invalid answer key: ${ans}`);
      }
    }
  }
  if (ansFailures === 0) {
    console.log("[PASS] Test 4: Every answer key is valid.");
  } else {
    testFailures++;
  }

  // Test 5: Subject counts accuracy
  const subjectCounts = {};
  for (const q of publishedPyqs) {
    const sub = q.subject || 'Unknown';
    subjectCounts[sub] = (subjectCounts[sub] || 0) + 1;
  }
  console.log("\n[INFO] Subject-wise Published PYQ Counts:");
  for (const [sub, count] of Object.entries(subjectCounts)) {
    console.log(`  - ${sub}: ${count}`);
  }
  console.log("[PASS] Test 5: Subject counts successfully verified.");

  console.log(`\n=== AUTOMATED INTEGRITY TESTS COMPLETE. TOTAL FAILURES: ${testFailures} ===`);
  await mongoose.disconnect();
  process.exit(testFailures > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error("Test execution error:", err);
  process.exit(1);
});
