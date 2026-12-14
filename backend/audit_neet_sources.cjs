const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function audit() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  console.log("=== ALL QUESTIONS COLLECTION STATS ===");
  const totalCount = await questions.countDocuments();
  console.log("Total documents in questions:", totalCount);

  const byExamCode = await questions.aggregate([
    { $group: { _id: "$examCode", count: { $sum: 1 }, active: { $sum: { $cond: ["$isActive", 1, 0] } }, published: { $sum: { $cond: ["$isPublished", 1, 0] } } } }
  ]).toArray();
  console.log("By ExamCode:", byExamCode);

  const neetBreakdown = await questions.aggregate([
    { $match: { examCode: "NEET_UG" } },
    { $group: { _id: { subject: "$subject", questionType: "$questionType", isActive: "$isActive", isPublished: "$isPublished" }, count: { $sum: 1 } } }
  ]).toArray();
  console.log("NEET_UG Breakdown:", neetBreakdown);

  // Check how many non-placeholder NEET PYQs exist
  const genuineNeetPYQs = await questions.find({
    examCode: "NEET_UG",
    questionType: "PYQ",
    isActive: true,
    isPublished: true,
    questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i },
    "options.text": { $not: /Option [A-D]/i }
  }).toArray();

  console.log("Genuine non-placeholder NEET_UG PYQs by subject:");
  const genCounts = {};
  genuineNeetPYQs.forEach(q => {
    genCounts[q.subject] = (genCounts[q.subject] || 0) + 1;
  });
  console.log(genCounts);

  // Check practice questions for NEET
  const practiceNeet = await questions.find({
    questionType: "PRACTICE",
    $or: [{ examCode: "NEET_UG" }, { subject: { $in: ["Biology", "Physics", "Chemistry"] } }]
  }).toArray();
  console.log("Practice NEET questions count:", practiceNeet.length);
  const pracCounts = {};
  practiceNeet.forEach(q => {
    pracCounts[q.subject] = (pracCounts[q.subject] || 0) + 1;
  });
  console.log("Practice by subject:", pracCounts);

  await mongoose.disconnect();
}
audit().catch(console.error);
