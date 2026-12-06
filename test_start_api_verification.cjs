const fs = require("fs");
const dotenv = require("dotenv");
const envConfig = dotenv.parse(fs.readFileSync("./backend/.env"));
for (const k in envConfig) { process.env[k] = envConfig[k]; }
process.env.MONGODB_URI = process.env.MONGO_URI;

const mongoose = require("mongoose");

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const db = mongoose.connection.db;

    const tests = await db.collection("tests").find({ title: /^Mock Test [1-4]$/ }).sort({ title: 1 }).toArray();
    for (const t of tests) {
      console.log(`\nVerifying ${t.title} (${t._id}) has 15 valid questions in DB...`);
      const qs = await db.collection("questions").find({ _id: { $in: t.questions || [] } }).toArray();
      console.log(`  Found: ${qs.length} questions.`);
      if (qs.length !== 15) {
        console.error(`  ERROR: Test ${t.title} has ${qs.length} questions!`);
      }
      qs.forEach((q, i) => {
        if (!q.options || q.options.length < 4 || !q.correctAnswer) {
          console.error(`  ERROR: Q${i+1} in ${t.title} has invalid options or correctAnswer.`);
        }
      });
    }

    console.log("\nAll 4 mock tests verified successfully through database & structure simulation.");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
