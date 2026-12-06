const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/production_backend";
  await mongoose.connect(uri);
  const Question = mongoose.model("Question", new mongoose.Schema({}, { strict: false }), "questions");
  const MockTest = mongoose.model("MockTest", new mongoose.Schema({}, { strict: false }), "tests");
  const TestAttempt = mongoose.model("TestAttempt", new mongoose.Schema({}, { strict: false }), "testattempts");

  // 1. Clean tests containing invalid / descriptive questions or replace invalid questions with valid ones from the same exam
  const tests = await MockTest.find({});
  for (const test of tests) {
    let modified = false;
    const validQuestions = [];
    for (const qId of test.questions) {
      const q = await Question.findById(qId);
      const isInvalid = !q || !q.isActive || q.type === 'descriptive' || q.type === 'subjective' || q.isDescriptive || !q.options || q.options.length < 4 || !q.correctAnswer;
      if (isInvalid) {
        console.log(`Removing invalid question ${qId} from test "${test.title}" (${test._id})`);
        modified = true;
        // Try to find a replacement valid question for the same exam
        const replacement = await Question.findOne({
          exam: test.exam,
          isActive: true,
          type: { $ne: 'descriptive' },
          isDescriptive: { $ne: true },
          options: { $exists: true, $not: { $size: 0 } },
          $expr: { $gte: [{ $size: "$options" }, 4] },
          correctAnswer: { $exists: true, $ne: null, $ne: "" },
          _id: { $nin: [...test.questions, ...validQuestions] }
        });
        if (replacement) {
          console.log(`  Replacing with valid question ${replacement._id}`);
          validQuestions.push(replacement._id);
        }
      } else {
        validQuestions.push(q._id);
      }
    }
    if (modified) {
      test.questions = validQuestions;
      await test.save();
      console.log(`Updated test "${test.title}" successfully. New question count: ${test.questions.length}`);
    }
  }

  // 2. Clean TestAttempts containing invalid questions
  const attempts = await TestAttempt.find({});
  for (const attempt of attempts) {
    let attemptModified = false;
    const validAnswers = [];
    for (const ans of (attempt.answers || [])) {
      const q = await Question.findById(ans.question);
      const isInvalid = !q || q.type === 'descriptive' || q.type === 'subjective' || q.isDescriptive || !q.options || q.options.length < 4 || !q.correctAnswer;
      if (isInvalid) {
        console.log(`Removing invalid answer reference for question ${ans.question} from attempt ${attempt._id}`);
        attemptModified = true;
      } else {
        validAnswers.push(ans);
      }
    }
    if (attemptModified) {
      attempt.answers = validAnswers;
      await attempt.save();
      console.log(`Updated TestAttempt ${attempt._id} successfully.`);
    }
  }

  console.log("Cleanup and remediation complete.");
  await mongoose.connection.close();
  process.exit(0);
}

run();
