const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config({ path: "backend/.env" });

async function auditHistory() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
  const db = mongoose.connection.db;

  const docs = await db.collection("questions").find({ subject: "History" }).toArray();
  console.log("Total History records:", docs.length);

  const textGroups = {};
  docs.forEach(d => {
    const key = (d.questionText || "").trim().toLowerCase();
    if (!textGroups[key]) textGroups[key] = [];
    textGroups[key].push(d);
  });

  console.log("Unique question texts:", Object.keys(textGroups).length);

  let duplicateCount = 0;
  for (const [text, items] of Object.entries(textGroups)) {
    if (items.length > 1) {
      duplicateCount++;
      console.log(`\nDuplicate Group ${duplicateCount} (Count: ${items.length}):`);
      console.log(`Text: ${text.substring(0, 80)}...`);
      items.forEach(it => {
        console.log(`  - ID: ${it._id} | Year: ${it.year} | Num: ${it.questionNumber} | Active: ${it.isActive} | Published: ${it.isPublished}`);
      });
    }
  }

  process.exit(0);
}

auditHistory().catch(err => {
  console.error(err);
  process.exit(1);
});

