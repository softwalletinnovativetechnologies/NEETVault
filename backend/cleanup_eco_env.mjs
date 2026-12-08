import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";

async function cleanup() {
  await mongoose.connect(MONGO_URI);
  const col = mongoose.connection.db.collection("questions");

  const records = await col.find({
    $or: [{ subject: "Economy" }, { subject: "Environment" }],
    questionType: "PYQ",
    isActive: true
  }).toArray();

  let deactivated = 0;
  for (const q of records) {
    const opts = Array.isArray(q.options) ? q.options : [];
    if (opts.length !== 4 || !["A", "B", "C", "D"].includes(q.correctAnswer)) {
      await col.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
      deactivated++;
    }
  }

  console.log(`Deactivated active records with invalid options/answers: ${deactivated}`);
  await mongoose.disconnect();
}

cleanup().catch(console.error);
