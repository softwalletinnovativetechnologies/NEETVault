import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });

const MONGO_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault";

async function auditEnvironmentDuplicates() {
  await mongoose.connect(MONGO_URI);
  const col = mongoose.connection.db.collection("questions");

  const envs = await col.find({ subject: "Environment", questionType: "PYQ", isActive: true }).toArray();
  console.log("Total active Environment PYQs:", envs.length);

  const textMap = {};
  for (const q of envs) {
    const cleanText = (q.questionText || "").trim().replace(/\s+/g, " ").toLowerCase();
    if (!textMap[cleanText]) {
      textMap[cleanText] = [];
    }
    textMap[cleanText].push({ id: q._id, year: q.examYear, num: q.questionNumber, text: (q.questionText || "").slice(0, 50) });
  }

  let duplicatesFound = 0;
  for (const [txt, items] of Object.entries(textMap)) {
    if (items.length > 1) {
      duplicatesFound++;
      console.log(`\nDuplicate Group (${items.length} items):`);
      items.forEach(it => console.log(`  ID:${it.id} Year:${it.year} Num:${it.num} Text:${it.text}`));
    }
  }

  console.log("\nTotal duplicate groups found:", duplicatesFound);
  await mongoose.disconnect();
}

auditEnvironmentDuplicates().catch(console.error);
