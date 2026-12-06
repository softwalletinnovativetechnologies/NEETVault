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
    
    const allAssigned = [];
    for (const t of tests) {
      const qs = await db.collection("questions").find({ _id: { $in: t.questions || [] } }).toArray();
      qs.forEach(q => {
        allAssigned.push({
          testTitle: t.title,
          testId: t._id.toString(),
          questionId: q._id.toString(),
          subject: q.subject,
          questionText: q.questionText,
          normText: (q.questionText || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "")
        });
      });
    }

    console.log(`Total assigned question slots across 4 tests: ${allAssigned.length}`);

    // Check duplicate IDs
    const idMap = new Map();
    const textMap = new Map();

    allAssigned.forEach(item => {
      // ID check
      if (!idMap.has(item.questionId)) {
        idMap.set(item.questionId, []);
      }
      idMap.get(item.questionId).push(item.testTitle);

      // Normalized text check
      if (!textMap.has(item.normText)) {
        textMap.set(item.normText, []);
      }
      textMap.get(item.normText).push({ testTitle: item.testTitle, questionId: item.questionId, text: item.questionText });
    });

    console.log("\n--- DUPLICATE QUESTION IDs ---");
    let idDupCount = 0;
    idMap.forEach((tests, qId) => {
      if (tests.length > 1) {
        idDupCount++;
        console.log(`QID ${qId} is used in tests: ${tests.join(", ")}`);
      }
    });
    if (idDupCount === 0) console.log("None (Zero duplicate IDs across tests)");

    console.log("\n--- DUPLICATE / SEMANTICALLY REPEATED NORM TEXTS ---");
    let textDupCount = 0;
    textMap.forEach((occurrences, normText) => {
      if (occurrences.length > 1) {
        textDupCount++;
        console.log(`Normalized Text (${normText.substring(0, 30)}...) appears ${occurrences.length} times:`);
        occurrences.forEach(occ => {
          console.log(`  - Test: ${occ.testTitle} | ID: ${occ.questionId} | Text: "${occ.text}"`);
        });
      }
    });
    if (textDupCount === 0) console.log("None (Zero duplicate normalized texts across tests)");

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
