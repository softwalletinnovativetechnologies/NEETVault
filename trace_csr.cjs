const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/production_backend";
  await mongoose.connect(uri);
  const Question = mongoose.model("Question", new mongoose.Schema({}, { strict: false }), "questions");
  const MockTest = mongoose.model("MockTest", new mongoose.Schema({}, { strict: false }), "tests");
  const TestAttempt = mongoose.model("TestAttempt", new mongoose.Schema({}, { strict: false }), "testattempts");

  console.log("--- SEARCHING FOR CSR QUESTION ---");
  const csrQuestions = await Question.find({
    $or: [
      { questionText: /Corporate social responsibility/i },
      { questionText: /CSR/i }
    ]
  }).lean();

  console.log(`Found ${csrQuestions.length} matching CSR questions:`);
  const csrIds = [];
  for (const q of csrQuestions) {
    console.log(`ID: ${q._id} | Text: "${q.questionText}" | Exam: ${q.exam} | Type: ${q.type} | Options: ${q.options?.length}`);
    csrIds.push(q._id.toString());
  }

  console.log("\n--- CHECKING MOCK TESTS CONTAINING CSR QUESTION ---");
  const tests = await MockTest.find({}).lean();
  for (const t of tests) {
    const hasCsr = (t.questions || []).some(qId => csrIds.includes(qId.toString()));
    if (hasCsr) {
      console.log(`[FOUND IN TEST] Test ID: ${t._id} | Title: "${t.title}" | Exam: ${t.exam}`);
    }
  }

  console.log("\n--- CHECKING TEST ATTEMPTS CONTAINING CSR QUESTION ---");
  const attempts = await TestAttempt.find({}).lean();
  for (const a of attempts) {
    const hasCsrAnswer = (a.answers || []).some(ans => csrIds.includes(ans.question.toString()));
    if (hasCsrAnswer) {
      console.log(`[FOUND IN ATTEMPT] Attempt ID: ${a._id} | Test: ${a.mockTest}`);
    }
  }

  await mongoose.connection.close();
  process.exit(0);
}

run();
