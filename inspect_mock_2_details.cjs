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
    const t = await db.collection("tests").findOne({ title: "Mock Test 2" });
    console.log("Mock Test 2 ID:", t._id);
    const qs = await db.collection("questions").find({ _id: { $in: t.questions || [] } }).toArray();
    qs.forEach((q, idx) => {
      console.log(`[Q${idx+1}] ID: ${q._id} | Subj: ${q.subject} | Text: "${q.questionText}" | Options: ${JSON.stringify(q.options.map(o => o.text || o))}`);
    });
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
