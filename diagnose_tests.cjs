const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/production_backend";
  await mongoose.connect(uri);
  console.log("Connected to MongoDB:", uri);

  const MockTest = mongoose.model("MockTest", new mongoose.Schema({}, { strict: false }), "tests");
  const Question = mongoose.model("Question", new mongoose.Schema({}, { strict: false }), "questions");
  const TestAttempt = mongoose.model("TestAttempt", new mongoose.Schema({}, { strict: false }), "testattempts");

  const tests = await MockTest.find({}).lean();
  console.log(`=== ALL MOCK TESTS (${tests.length}) ===`);
  for (const t of tests) {
    console.log(`Test ID: ${t._id} | Title: "${t.title}" | Exam: ${t.exam} | Questions Count: ${t.questions?.length}`);
    for (const qId of (t.questions || [])) {
      const q = await Question.findById(qId).lean();
      if (!q) {
        console.log(`  [ORPHAN QID]: ${qId}`);
      } else {
        const isDesc = q.type === 'descriptive' || q.type === 'subjective' || q.isDescriptive || !q.options || q.options.length < 4 || q.correctAnswer === undefined || q.correctAnswer === null;
        if (isDesc) {
          console.log(`  [INVALID Q]: ID: ${q._id} | Text: "${q.questionText?.substring(0, 50)}..." | Options: ${q.options?.length} | Type: ${q.type || q.isDescriptive}`);
        }
      }
    }
  }

  const csrQ = await Question.findOne({ questionText: /Corporate social responsibility/i }).lean();
  if (csrQ) {
    console.log(`\n=== CSR QUESTION FOUND === ID: ${csrQ._id}`);
    const affectedTests = await MockTest.find({ questions: csrQ._id }).lean();
    console.log("Tests containing CSR question:", affectedTests.map(t => ({ id: t._id, title: t.title })));
    const affectedAttempts = await TestAttempt.find({ 'answers.question': csrQ._id }).lean();
    console.log("Attempts containing CSR question:", affectedAttempts.map(a => ({ id: a._id, student: a.student, mockTest: a.mockTest || a.test })));
  } else {
    console.log("\n=== CSR QUESTION NOT FOUND IN DB ===");
  }

  await mongoose.connection.close();
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
