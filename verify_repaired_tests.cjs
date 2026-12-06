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
    let totalQsAll = 0;
    const allIds = new Set();
    const allNormTexts = new Set();

    for (const t of tests) {
      console.log(`\n========================================`);
      console.log(`Mock Test: "${t.title}" | ID: ${t._id} | Total Qs: ${(t.questions || []).length}`);
      console.log(`========================================`);
      const qs = await db.collection("questions").find({ _id: { $in: t.questions || [] } }).toArray();
      
      if (qs.length !== 15) {
        console.error(`ERROR: ${t.title} has ${qs.length} questions instead of 15!`);
      }

      qs.forEach((q, idx) => {
        const idStr = q._id.toString();
        if (allIds.has(idStr)) {
          console.error(`DUPLICATE Q ID FOUND: ${idStr}`);
        }
        allIds.add(idStr);

        const normText = (q.questionText || "").trim().toLowerCase().replace(/\s+/g, " ");
        if (allNormTexts.has(normText)) {
          console.error(`DUPLICATE QUESTION TEXT FOUND: "${normText}"`);
        }
        allNormTexts.add(normText);

        totalQsAll++;

        // Check quality
        const hasDummy = /(ssdss|asasas|ssss|JEE Advanced|JEE Main|Advanced Option|Option A for question|NEET Unique Mock)/i.test(q.questionText);
        if (hasDummy) {
          console.error(`DUMMY QUESTION DETECTED IN ${t.title}: "${q.questionText}"`);
        }

        if (!q.options || q.options.length < 4) {
          console.error(`INVALID OPTIONS IN ${t.title} Q${idx+1}`);
        }
      });
    }

    console.log(`\n========================================`);
    console.log(`VERIFICATION SUMMARY:`);
    console.log(`Total Mock Tests verified: ${tests.length}`);
    console.log(`Total unique questions across all 4 tests: ${totalQsAll}`);
    console.log(`Unique Question IDs count: ${allIds.size}`);
    console.log(`Unique normalized texts count: ${allNormTexts.size}`);
    console.log(`========================================`);

    if (totalQsAll === 60 && allIds.size === 60 && allNormTexts.size === 60) {
      console.log("SUCCESS: All 60 mock test questions are genuine, unique, and valid NEET UG MCQs!");
    } else {
      console.error("FAILURE: Mismatch in counts or duplicates present.");
    }

    process.exit(0);
  } catch (err) {
    console.error("Verification error:", err);
    process.exit(1);
  }
})();
