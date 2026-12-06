import mongoose from "mongoose";
import dotenv from "dotenv";
import { isValidMCQ, normalizeQuestionOptions } from "./backend/src/utils/mcqValidation.js";

dotenv.config({ path: "./backend/.env" });

async function runDetailedAudit() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  console.log("Connected to MongoDB:", db.databaseName);

  const tests = await db.collection("tests").find({}).toArray();
  console.log(`Found ${tests.length} mock tests in 'tests' collection.`);

  for (const test of tests) {
    console.log(`\n========================================`);
    console.log(`Test: "${test.title}" (ID: ${test._id})`);
    const qIds = test.questions || [];
    console.log(`Total assigned questions: ${qIds.length}`);

    let validCount = 0;
    let invalidCount = 0;

    for (let i = 0; i < qIds.length; i++) {
      const qId = qIds[i];
      const q = await db.collection("questions").findOne({ _id: new mongoose.Types.ObjectId(qId) });
      if (!q) {
        invalidCount++;
        console.log(`  [MISSING] Index ${i}: ID ${qId} not found in questions collection`);
        continue;
      }
      const valid = isValidMCQ(q);
      if (valid) {
        validCount++;
      } else {
        invalidCount++;
        console.log(`  [INVALID] Index ${i}: ID ${q._id}, text="${(q.questionText || q.text || "").substring(0, 40)}...", options=${q.options?.length}, correctAnswer=${q.correctAnswer}`);
      }
    }
    console.log(`Summary for "${test.title}": Valid = ${validCount}, Invalid/Missing = ${invalidCount}`);
  }

  await mongoose.disconnect();
}

runDetailedAudit().catch(err => {
  console.error("Audit error:", err);
  process.exit(1);
});
