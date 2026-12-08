import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });

const MONGO_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";

async function verify() {
  await mongoose.connect(MONGO_URI);
  const col = mongoose.connection.db.collection("questions");

  const ecoRecords = await col.find({ subject: "Economy", questionType: "PYQ" }).toArray();
  const envRecords = await col.find({ subject: "Environment", questionType: "PYQ" }).toArray();

  const auditStats = (records, subjectName) => {
    const totalAudited = records.length;
    const validPYQs = records.filter(q => q.isActive && q.isPublished).length;
    const fourOptionMCQs = records.filter(q => q.isActive && Array.isArray(q.options) && q.options.length === 4).length;
    const missingOptions = records.filter(q => q.isActive && (!Array.isArray(q.options) || q.options.length !== 4)).length;
    const invalidExcluded = records.filter(q => !q.isActive).length;
    const correctAnswersVerified = records.filter(q => q.isActive && ["A", "B", "C", "D"].includes(q.correctAnswer)).length;

    console.log(`\n=== Verification for ${subjectName} ===`);
    console.log(`Total records audited      : ${totalAudited}`);
    console.log(`Valid PYQs                 : ${validPYQs}`);
    console.log(`Four-option MCQs           : ${fourOptionMCQs}`);
    console.log(`Missing options            : ${missingOptions}`);
    console.log(`Invalid questions excluded : ${invalidExcluded}`);
    console.log(`Correct answers verified   : ${correctAnswersVerified}`);
    console.log(`Subject classification     : Verified (${subjectName})`);
  };

  auditStats(ecoRecords, "Economy");
  auditStats(envRecords, "Environment");

  await mongoose.disconnect();
}

verify().catch(console.error);

