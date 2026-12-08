import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";

async function inspectChemistry() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB:", MONGO_URI);
  const db = mongoose.connection.db;
  const questionsCol = db.collection("questions");

  // Fetch ALL questions where subject is Chemistry or related
  const allChem = await questionsCol.find({
    $or: [
      { subject: "Chemistry" },
      { subject: /Chemistry/i },
      { paperCode: "CHEMISTRY" }
    ]
  }).toArray();

  console.log(`\n==================================================`);
  console.log(`TOTAL CHEMISTRY QUESTIONS IN DB: ${allChem.length}`);
  console.log(`==================================================\n`);

  // Group by examCode & questionType & isActive & isPublished
  const summary = {};
  allChem.forEach(q => {
    const key = `${q.examCode || 'NO_EXAM'}_${q.questionType || 'NO_TYPE'}_active:${q.isActive}_pub:${q.isPublished}`;
    summary[key] = (summary[key] || 0) + 1;
  });
  console.log("Summary Breakdown:");
  console.table(summary);

  // Separate NEET PYQs
  const neetPYQs = allChem.filter(q => (q.examCode === "NEET_UG" || q.examCode === "NEET") && q.questionType === "PYQ");
  console.log(`\nTotal NEET Chemistry PYQ records in DB: ${neetPYQs.length}`);

  const activeNeetPYQs = neetPYQs.filter(q => q.isActive);
  console.log(`Active NEET Chemistry PYQ records: ${activeNeetPYQs.length}`);

  console.log("\n--- ACTIVE NEET CHEMISTRY PYQS DETAIL ---");
  activeNeetPYQs.forEach((q, idx) => {
    console.log(`\n[Active #${idx + 1}] ID: ${q._id} | Year: ${q.examYear} | Chapter: "${q.chapter}" | Topic: "${q.topic}" | Pub: ${q.isPublished}`);
    console.log(`Text: ${q.questionText}`);
    console.log(`Options:`, q.options ? q.options.map(o => `${o.label}: ${o.text}`).join(" | ") : "NONE");
    console.log(`Answer: ${q.correctAnswer}`);
    console.log(`Explanation: ${q.explanation}`);
  });

  console.log("\n--- INACTIVE NEET CHEMISTRY PYQS (first 20) ---");
  const inactiveNeetPYQs = neetPYQs.filter(q => !q.isActive);
  inactiveNeetPYQs.slice(0, 20).forEach((q, idx) => {
    console.log(`\n[Inactive #${idx + 1}] ID: ${q._id} | Year: ${q.examYear} | Chapter: "${q.chapter}" | Pub: ${q.isPublished}`);
    console.log(`Text: ${q.questionText}`);
    console.log(`Options:`, q.options ? q.options.map(o => `${o.label}: ${o.text}`).join(" | ") : "NONE");
  });

  await mongoose.disconnect();
}

inspectChemistry().catch(console.error);

