import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

const inspectTests = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
    const db = mongoose.connection.db;
    const tests = await db.collection("tests").find({}).toArray();

    for (let t of tests) {
      const qIds = t.questions || [];
      const qDocs = await db.collection("questions").find({ _id: { $in: qIds } }).toArray();
      console.log(`Test: "${t.title}" (${t._id}) | Configured: ${qIds.length} | Found docs: ${qDocs.length}`);
      if (qDocs.length < 15) {
        console.log(`  ⚠️ MOCK TEST WITH < 15 QUESTIONS: "${t.title}" (${t._id}) has ${qDocs.length} valid questions.`);
      }
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

inspectTests();
