const fs = require("fs");
const dotenv = require("dotenv");
const envConfig = dotenv.parse(fs.readFileSync("./backend/.env"));
for (const k in envConfig) { process.env[k] = envConfig[k]; }
process.env.MONGODB_URI = process.env.MONGO_URI;

const mongoose = require("mongoose");

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB:", mongoose.connection.name);
    const db = mongoose.connection.db;

    const tests = await db.collection("tests").find({ title: /^Mock Test [1-4]$/ }).toArray();
    for (const t of tests) {
      console.log(`\n========================================`);
      console.log(`Mock Test: "${t.title}" | ID: ${t._id}`);
      console.log(`========================================`);
      const qs = await db.collection("questions").find({ _id: { $in: t.questions || [] } }).toArray();
      qs.forEach((q, idx) => {
        console.log(`  [Q${idx+1}] ID: ${q._id} | Subj: ${q.subject} | Exam: ${q.examCode || q.exam}`);
        console.log(`       Text: "${q.questionText}"`);
        console.log(`       Options: ${JSON.stringify(q.options.map(o => o.text || o))}`);
        console.log(`       Correct: ${q.correctAnswer}`);
      });
    }
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
})();
