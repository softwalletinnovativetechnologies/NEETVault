import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });

const MONGO_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";

async function inspectAllActiveEnvironment() {
  await mongoose.connect(MONGO_URI);
  const col = mongoose.connection.db.collection("questions");

  const envs = await col.find({ subject: "Environment", questionType: "PYQ", isActive: true }).sort({ examYear: -1, questionNumber: 1 }).toArray();
  console.log("Total active Environment PYQs:", envs.length);

  envs.forEach((q, idx) => {
    console.log(`[Q${idx + 1}] ID:${q._id} Year:${q.examYear} Num:${q.questionNumber} Text:${(q.questionText || "").slice(0, 60)}`);
  });

  await mongoose.disconnect();
}

inspectAllActiveEnvironment().catch(console.error);
