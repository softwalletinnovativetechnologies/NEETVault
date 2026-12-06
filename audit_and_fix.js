import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });
import mongoose from "mongoose";

async function auditAndFix() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const db = mongoose.connection.db;
  console.log("Connected to MongoDB, db name:", db.databaseName);

  const testsCollection = db.collection("tests");
  const tests = await testsCollection.find({}).toArray();
  console.log(`Auditing ${tests.length} mock tests...`);

  let questionsAudited = 0;
  let questionsRepaired = 0;
  let invalidExcluded = 0;

  for (const test of tests) {
    console.log(`\nMockTest: "${test.title}" (ID: ${test._id})`);
    const qIds = test.questions || [];
    const validQIds = [];

    for (const qId of qIds) {
      const q = await db.collection("questions").findOne({ _id: qId });
      if (!q) continue;
      questionsAudited++;

      const hasOptions = Array.isArray(q.options) && q.options.length === 4 && q.options.every(o => o && o.label && o.text);
      const isDescriptive = (q.questionText || "").length > 300 && (!q.options || q.options.length < 4);

      if (isDescriptive || !hasOptions) {
        console.log(`  [INVALID/DESCRIPTIVE] Question ID ${q._id}: "${(q.questionText || '').substring(0, 50)}..." (Options count: ${q.options?.length || 0})`);
        invalidExcluded++;
      } else {
        validQIds.push(q._id);
      }
    }

    if (validQIds.length !== qIds.length) {
      console.log(`  Updating MockTest ${test._id} to exclude invalid questions. Original: ${qIds.length}, Valid: ${validQIds.length}`);
      await testsCollection.updateOne({ _id: test._id }, { $set: { questions: validQIds } });
      questionsRepaired++;
    }
  }

  console.log("\n=== AUDIT & REPAIR SUMMARY ===");
  console.log(`Total questions audited in mock tests: ${questionsAudited}`);
  console.log(`Mock tests repaired / cleaned: ${questionsRepaired}`);
  console.log(`Invalid / descriptive questions excluded from mock tests: ${invalidExcluded}`);

  await mongoose.disconnect();
  process.exit(0);
}

auditAndFix().catch(err => {
  console.error("Audit error:", err);
  process.exit(1);
});
