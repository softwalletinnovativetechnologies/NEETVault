const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/production_backend";
  await mongoose.connect(uri);
  const Question = mongoose.model("Question", new mongoose.Schema({}, { strict: false }), "questions");
  const MockTest = mongoose.model("MockTest", new mongoose.Schema({}, { strict: false }), "tests");
  const TestAttempt = mongoose.model("TestAttempt", new mongoose.Schema({}, { strict: false }), "testattempts");

  const qs = await Question.find({ questionText: /Corporate/i }).lean();
  console.log("Found questions with 'Corporate':", qs.map(q => ({ id: q._id, text: q.questionText, options: q.options?.length, type: q.type })));

  const descQs = await Question.find({ $or: [{ isDescriptive: true }, { type: 'descriptive' }, { type: 'subjective' }, { 'options.0': { $exists: false } }, { options: { $size: 0 } }] }).lean();
  console.log(`Total descriptive/options-less questions in DB: ${descQs.length}`);
  for (const q of descQs) {
    console.log(`- Q ID: ${q._id} | Text: "${q.questionText?.substring(0, 60)}..." | Options: ${q.options?.length} | Type: ${q.type} | isDescriptive: ${q.isDescriptive}`);
    const tests = await MockTest.find({ questions: q._id }).lean();
    if (tests.length > 0) {
      console.log(`  -> Included in mock tests:`, tests.map(t => ({ id: t._id, title: t.title })));
    }
    const attempts = await TestAttempt.find({ 'answers.question': q._id }).lean();
    if (attempts.length > 0) {
      console.log(`  -> Included in test attempts:`, attempts.map(a => ({ id: a._id, student: a.student, mockTest: a.mockTest || a.test })));
    }
  }

  await mongoose.connection.close();
  process.exit(0);
}

run();
