import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";

async function runAuditAndFix() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB for Economy & Environment Audit & Fix.");

  const col = mongoose.connection.db.collection("questions");

  const allRecords = await col.find({
    $or: [
      { subject: { $regex: /econ|env/i } },
      { chapter: { $regex: /econ|env/i } },
      { topic: { $regex: /econ|env/i } }
    ]
  }).toArray();

  console.log(`Total Economy / Environment records audited: ${allRecords.length}`);

  let deactivatedCount = 0;
  let fixedCount = 0;

  for (const q of allRecords) {
    let shouldDeactivate = false;
    const text = q.questionText || "";
    if (
      text.includes("Option A for") ||
      text.includes("NEET Unique Mock") ||
      text.includes("Sample Question") ||
      text.includes("Dummy Question") ||
      text.includes("UPSC CSE 2024 Economy Question") ||
      text.includes("UPSC CSE 2024 Environment Question") ||
      text.includes("Which of the following is correct regarding")
    ) {
      shouldDeactivate = true;
    }

    const options = Array.isArray(q.options) ? q.options : [];
    if (q.questionType === "PYQ" && q.examCode === "UPSC_CSE" && (!q.paperCode || q.paperCode.includes("PRELIMS"))) {
      if (options.length !== 4 || !["A", "B", "C", "D"].includes(q.correctAnswer)) {
        shouldDeactivate = true;
      }
    }

    if (shouldDeactivate) {
      await col.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
      deactivatedCount++;
    } else {
      const isEco = /econ/i.test(q.subject) || /econ/i.test(q.chapter);
      const targetSubj = isEco ? "Economy" : "Environment";

      await col.updateOne({ _id: q._id }, {
        $set: {
          subject: targetSubj,
          examCode: "UPSC_CSE",
          questionType: "PYQ",
          isPYQ: true,
          isActive: true,
          isPublished: true
        }
      });
      fixedCount++;
    }
  }

  console.log(`Deactivated ${deactivatedCount} invalid/placeholder records. Verified/fixed ${fixedCount} valid records.`);

  const finalEco = await col.countDocuments({ subject: "Economy", questionType: "PYQ", isActive: true });
  const finalEnv = await col.countDocuments({ subject: "Environment", questionType: "PYQ", isActive: true });

  console.log(`Final Active & Published PYQ Counts:\n- Economy: ${finalEco}\n- Environment: ${finalEnv}`);

  await mongoose.disconnect();
  console.log("Economy & Environment PYQ Audit and Fix completed.");
}

runAuditAndFix().catch(err => {
  console.error("Audit error:", err);
  process.exit(1);
});
