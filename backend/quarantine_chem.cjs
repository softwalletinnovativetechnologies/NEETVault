const mongoose = require("mongoose");
const dotenv = require("dotenv");
const fs = require("fs");
dotenv.config({ path: "./backend/.env" });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
  const Question = mongoose.model("Question", new mongoose.Schema({}, { strict: false }));
  
  const timestamp = Date.now();
  const backupPath = `backend/backup_chemistry_pyq_pre_quarantine_${timestamp}.json`;
  
  const chemPYQs = await Question.find({ subject: "Chemistry", questionType: "PYQ" }).lean();
  fs.writeFileSync(backupPath, JSON.stringify(chemPYQs, null, 2));
  console.log("Created pre-quarantine backup:", backupPath, "records:", chemPYQs.length);

  const manifestPath = `backend/repair_manifest_chemistry_quarantine_${timestamp}.json`;
  const manifest = {
    timestamp,
    totalInspected: chemPYQs.length,
    actions: []
  };

  const manifest35 = JSON.parse(fs.readFileSync("backend/repair_manifest_chemistry_1797133163092.json", "utf8"));
  const retainedIds = new Set(manifest35.actions.filter(a => a.action === "RETAIN_PUBLISHED").map(a => a.id));

  let updateCount = 0;
  for (const q of chemPYQs) {
    const qIdStr = q._id.toString();
    if (retainedIds.has(qIdStr)) {
      if (!q.isActive || !q.isPublished) {
        await Question.updateOne({ _id: q._id }, { $set: { isActive: true, isPublished: true } });
        updateCount++;
      }
      manifest.actions.push({ id: qIdStr, action: "RETAIN_PUBLISHED", reason: "Prompt 35 verified genuine NEET Chemistry PYQ" });
    } else {
      if (q.isActive || q.isPublished) {
        await Question.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
        updateCount++;
      }
      manifest.actions.push({ id: qIdStr, action: "QUARANTINE_INACTIVE", reason: "Synthetic, placeholder, duplicate, or unverified Chemistry record" });
    }
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log("Created repair manifest:", manifestPath, "updated records:", updateCount);

  const finalTotal = await Question.countDocuments({ subject: "Chemistry", questionType: "PYQ" });
  const finalActive = await Question.countDocuments({ subject: "Chemistry", questionType: "PYQ", isActive: true });
  const finalPublished = await Question.countDocuments({ subject: "Chemistry", questionType: "PYQ", isPublished: true });
  const finalActivePub = await Question.countDocuments({ subject: "Chemistry", questionType: "PYQ", isActive: true, isPublished: true });

  console.log("Final Chemistry PYQ Total:", finalTotal);
  console.log("Final Chemistry PYQ Active:", finalActive);
  console.log("Final Chemistry PYQ Published:", finalPublished);
  console.log("Final Chemistry PYQ Active AND Published:", finalActivePub);

  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
