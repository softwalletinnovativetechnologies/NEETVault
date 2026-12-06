import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });
import mongoose from "mongoose";

async function deepAudit() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const db = mongoose.connection.db;

  const tests = await db.collection("tests").find({}).toArray();
  console.log(`Found ${tests.length} tests in database.`);

  for (const test of tests) {
    console.log(`\n----------------------------------------`);
    console.log(`Test: ${test.title} (${test._id})`);
    console.log(`Duration: ${test.duration || test.timeLimit || 'N/A'} mins`);
    console.log(`Questions field type:`, typeof test.questions, Array.isArray(test.questions) ? `Array of length ${test.questions.length}` : test.questions);
    if (Array.isArray(test.questions)) {
      for (let i = 0; i < test.questions.length; i++) {
        const qId = test.questions[i];
        const q = await db.collection("questions").findOne({ _id: qId });
        if (!q) {
          console.log(`  [${i+1}] Question ID ${qId}: NOT FOUND IN DB`);
        } else {
          const opts = q.options || [];
          const has4Opts = opts.length === 4;
          console.log(`  [${i+1}] QID: ${q._id} | Exam: ${q.exam} | Subject: ${q.subject} | Opts: ${opts.length} | Ans: ${q.correctAnswer} | Text: "${(q.questionText || '').substring(0, 40)}..."`);
        }
      }
    }
  }

  await mongoose.disconnect();
}

deepAudit().catch(console.error);
