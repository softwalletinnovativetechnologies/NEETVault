const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/production_backend";
  await mongoose.connect(uri);
  const Question = mongoose.model("Question", new mongoose.Schema({}, { strict: false }), "questions");
  const MockTest = mongoose.model("MockTest", new mongoose.Schema({}, { strict: false }), "tests");
  const TestAttempt = mongoose.model("TestAttempt", new mongoose.Schema({}, { strict: false }), "testattempts");

  const csrId = new mongoose.Types.ObjectId("6b0eb0099f0f4f9428768d71");

  console.log("1. Removing CSR question from all MockTests...");
  const tests = await MockTest.find({});
  for (const t of tests) {
    const origLen = t.questions.length;
    t.questions = t.questions.filter(qid => qid.toString() !== csrId.toString());
    if (t.questions.length !== origLen) {
      // Find a replacement valid MCQ for the same exam
      const replacement = await Question.findOne({
        exam: t.exam,
        isActive: true,
        type: { $ne: 'descriptive' },
        isDescriptive: { $ne: true },
        options: { $exists: true, $not: { $size: 0 } },
        $expr: { $gte: [{ $size: "$options" }, 4] },
        correctAnswer: { $exists: true, $ne: null, $ne: "" },
        _id: { $nin: t.questions }
      });
      if (replacement) {
        t.questions.push(replacement._id);
        console.log(`Replaced CSR question in test "${t.title}" with valid MCQ ${replacement._id}`);
      }
      await t.save();
    }
  }

  console.log("2. Deactivating or deleting CSR question from questions collection...");
  await Question.findByIdAndUpdate(csrId, { isActive: false, type: 'descriptive', options: [] });

  console.log("3. Cleaning TestAttempts...");
  const attempts = await TestAttempt.find({});
  for (const a of attempts) {
    const origLen = (a.answers || []).length;
    a.answers = (a.answers || []).filter(ans => ans.question.toString() !== csrId.toString());
    if (a.answers.length !== origLen) {
      await a.save();
    }
  }

  console.log("Remediation complete.");
  await mongoose.connection.close();
  process.exit(0);
}

run();
