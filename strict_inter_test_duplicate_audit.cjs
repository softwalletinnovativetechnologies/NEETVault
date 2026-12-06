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

    const tests = await db.collection("tests").find({ title: /^Mock Test [1-4]$/ }).sort({ title: 1 }).toArray();
    
    const testQuestions = {};
    for (const t of tests) {
      const qs = await db.collection("questions").find({ _id: { $in: t.questions || [] } }).toArray();
      testQuestions[t.title] = qs.map(q => ({
        id: q._id.toString(),
        text: q.questionText,
        norm: (q.questionText || "").trim().toLowerCase().replace(/\s+/g, " ")
      }));
    }

    // Check cross-test duplicates
    const globalSeen = new Map(); // norm -> testTitle
    let duplicatesFound = 0;

    for (const [title, qs] of Object.entries(testQuestions)) {
      console.log(`\n--- ${title} (${qs.length} questions) ---`);
      qs.forEach((q, idx) => {
        console.log(`  Q${idx+1} [${q.id}]: "${q.text.substring(0, 60)}..."`);
        if (globalSeen.has(q.norm)) {
          console.error(`  --> DUPLICATE ACROSS TESTS! Already seen in "${globalSeen.get(q.norm)}"`);
          duplicatesFound++;
        } else {
          globalSeen.set(q.norm, title);
        }
      });
    }

    console.log(`\nTotal cross-test duplicates found: ${duplicatesFound}`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
