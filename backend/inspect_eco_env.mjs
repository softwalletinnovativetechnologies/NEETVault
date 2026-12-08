import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/neetvault";

async function inspectEcoEnv() {
  await mongoose.connect(MONGO_URI);
  const col = mongoose.connection.db.collection("questions");

  const ecoEnv = await col.find({
    $or: [
      { subject: { $regex: /econ|env/i } },
      { chapter: { $regex: /econ|env/i } },
      { topic: { $regex: /econ|env/i } }
    ]
  }).toArray();

  console.log(`Total Economy / Environment matched records: ${ecoEnv.length}`);
  const subjects = {};
  const examCodes = {};
  const types = {};

  ecoEnv.forEach(q => {
    subjects[q.subject] = (subjects[q.subject] || 0) + 1;
    examCodes[q.examCode] = (examCodes[q.examCode] || 0) + 1;
    types[q.questionType] = (types[q.questionType] || 0) + 1;
  });

  console.log("Subjects:", subjects);
  console.log("Exam Codes:", examCodes);
  console.log("Question Types:", types);

  // Sample records
  console.log("\nSample records (up to 10):");
  ecoEnv.slice(0, 10).forEach((q, i) => {
    console.log(`${i+1}. ID: ${q._id} | Subj: ${q.subject} | Exam: ${q.examCode} (${q.examYear}) | Act: ${q.isActive} | Pub: ${q.isPublished} | Opts: ${q.options ? q.options.length : 0} | Ans: ${q.correctAnswer}`);
    console.log(`   Text: "${q.questionText?.substring(0, 80)}..."`);
  });

  await mongoose.disconnect();
}

inspectEcoEnv().catch(err => {
  console.error(err);
  process.exit(1);
});
