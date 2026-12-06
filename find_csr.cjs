const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/production_backend";
  await mongoose.connect(uri);
  const Question = mongoose.model("Question", new mongoose.Schema({}, { strict: false }), "questions");
  const MockTest = mongoose.model("MockTest", new mongoose.Schema({}, { strict: false }), "tests");
  const TestAttempt = mongoose.model("TestAttempt", new mongoose.Schema({}, { strict: false }), "testattempts");

  const csrQ = await Question.findOne({ questionText: /Corporate social responsibility/i }).lean();
  if (csrQ) {
    console.log("Found CSR Question ID:", csrQ._id);
    const tests = await MockTest.find({ questions: csrQ._id }).lean();
    console.log("Mock tests with CSR question:", tests.map(t => ({ id: t._id, title: t.title })));
    const attempts = await TestAttempt.find({ 'answers.question': csrQ._id }).lean();
    console.log("Attempts with CSR question:", attempts.map(a => ({ id: a._id, student: a.student, mockTest: a.mockTest || a.test })));
  } else {
    console.log("CSR Question not found by regex. Searching all questions with 'Corporate'...");
    const qs = await Question.find({ questionText: /Corporate/i }).lean();
    console.log("Matching questions:", qs.map(q => ({ id: q._id, text: q.questionText })));
  }

  await mongoose.connection.close();
  process.exit(0);
}

run();
