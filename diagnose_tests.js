import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });

const run = async () => {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB:", uri);

  const MockTest = (await import("./backend/src/models/MockTest.model.js")).default;
  const Question = (await import("./backend/src/models/Question.model.js")).default;
  const TestAttempt = (await import("./backend/src/models/TestAttempt.model.js")).default;

  const tests = await MockTest.find({}).lean();
  console.log(`=== ALL MOCK TESTS (${tests.length}) ===`);
  for (const t of tests) {
    console.log(`Test ID: ${t._id} | Title: "${t.title}" | Exam: ${t.exam} | Questions: ${t.questions?.length}`);
    for (const qId of (t.questions || [])) {
      const q = await Question.findById(qId).lean();
      if (!q) {
        console.log(`  [ORPHAN QID]: ${qId}`);
      } else if (q.options?.length < 4 || q.isDescriptive || q.type === 'descriptive') {
        console.log(`  [INVALID Q]: "${q.questionText?.substring(0, 40)}..." (Options: ${q.options?.length}, Descriptive: ${q.isDescriptive || q.type})`);
      }
    }
  }

  const csrQ = await Question.findOne({ questionText: /Corporate social responsibility/i }).lean();
  if (csrQ) {
    console.log(`\n=== CSR QUESTION FOUND === ID: ${csrQ._id}`);
    const affectedTests = await MockTest.find({ questions: csrQ._id }).lean();
    console.log("Tests containing CSR question:", affectedTests.map(t => ({ id: t._id, title: t.title })));
    const affectedAttempts = await TestAttempt.find({ 'answers.question': csrQ._id }).lean();
    console.log("Attempts containing CSR question:", affectedAttempts.map(a => ({ id: a._id, student: a.student, mockTest: a.mockTest })));
  } else {
    console.log("\n=== CSR QUESTION NOT FOUND IN DB ===");
  }

  process.exit(0);
};

run().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
