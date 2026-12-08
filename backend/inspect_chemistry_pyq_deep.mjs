import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";

async function deepAuditChemistry() {
  await mongoose.connect(MONGO_URI);
  const db = mongoose.connection.db;
  const questionsCol = db.collection("questions");

  const allChem = await questionsCol.find({
    $or: [
      { subject: "Chemistry" },
      { subject: /Chemistry/i },
      { paperCode: "CHEMISTRY" }
    ]
  }).toArray();

  console.log(`=== DEEP AUDIT OF ALL ${allChem.length} CHEMISTRY QUESTIONS IN DB ===\n`);

  let countTotal = allChem.length;
  let countActivePYQ = 0;
  let countInactivePYQ = 0;
  let countPractice = 0;
  let countNoType = 0;

  let placeholderOrFabricated = 0;
  let invalidOrIncomplete = 0;
  let genuineVerified = [];

  let duplicateSet = new Set();
  let textSeen = {};

  allChem.forEach((q, idx) => {
    if (q.questionType === "PYQ") {
      if (q.isActive) countActivePYQ++;
      else countInactivePYQ++;
    } else if (q.questionType === "PRACTICE") {
      countPractice++;
    } else {
      countNoType++;
    }

    const qText = (q.questionText || "").trim();
    const qLower = qText.toLowerCase();

    // Duplicate check
    if (textSeen[qLower]) {
      duplicateSet.add(q._id.toString());
    } else {
      textSeen[qLower] = q._id.toString();
    }

    // Check placeholder / fabricated pattern
    const isPlaceholder = (
      qText.includes("Option A for") ||
      qText.includes("Question #") ||
      qText.includes("standard NCERT curriculum") ||
      qText.includes("Which of the following is correct regarding") ||
      qText.includes("NEET Unique Mock Question") ||
      qText.includes("Sample Question") ||
      qText.includes("Dummy Question") ||
      /^q\d+$/i.test(qText)
    );

    // Check invalid / incomplete
    const hasValidOpts = Array.isArray(q.options) && q.options.length === 4 && q.options.every(o => o.text && o.text.trim() && !o.text.includes("Option A for") && !o.text.includes("Option B for"));
    const hasValidAns = ["A", "B", "C", "D"].includes(q.correctAnswer);

    if (isPlaceholder) {
      placeholderOrFabricated++;
    } else if (!hasValidOpts || !hasValidAns) {
      invalidOrIncomplete++;
    } else {
      // Genuine candidate
      genuineVerified.push(q);
    }
  });

  console.log(`Total Chemistry DB records: ${countTotal}`);
  console.log(`Active Chemistry PYQ records: ${countActivePYQ}`);
  console.log(`Inactive Chemistry PYQ records: ${countInactivePYQ}`);
  console.log(`Practice records: ${countPractice}`);
  console.log(`No type / other records: ${countNoType}`);
  console.log(`Fabricated / Placeholder questions: ${placeholderOrFabricated}`);
  console.log(`Invalid / Incomplete questions: ${invalidOrIncomplete}`);
  console.log(`Total Genuine Verified candidates across all types: ${genuineVerified.length}`);
  console.log(`Duplicates: ${duplicateSet.size}`);

  console.log("\n=== GENUINE VERIFIED CANDIDATES LIST ===");
  genuineVerified.forEach((q, idx) => {
    console.log(`\n[#${idx + 1}] ID: ${q._id} | Exam: ${q.examCode} | Type: ${q.questionType} | Year: ${q.examYear} | Subj: ${q.subject} | Active: ${q.isActive} | Pub: ${q.isPublished}`);
    console.log(`     Chapter: "${q.chapter}" | Topic: "${q.topic}"`);
    console.log(`     Text: ${q.questionText}`);
    console.log(`     Options:`, q.options.map(o => `${o.label}: ${o.text}`).join(" | "));
    console.log(`     Ans: ${q.correctAnswer} | Explanation: ${(q.explanation || "").slice(0, 100)}`);
  });

  await mongoose.disconnect();
}

deepAuditChemistry().catch(console.error);
