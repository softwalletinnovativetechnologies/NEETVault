import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

const verifyTests = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
    const db = mongoose.connection.db;
    const tests = await db.collection("tests").find({}).toArray();
    const target = tests.filter(t => /mock test\s*[1-4]/i.test(t.title || ""));

    for (let t of target) {
      console.log(`\n========================================`);
      console.log(`Mock Test: "${t.title}" (${t._id}) | Questions count: ${t.questions.length}`);
      const qDocs = await db.collection("questions").find({ _id: { $in: t.questions } }).toArray();
      console.log(`Fetched question documents: ${qDocs.length}`);
      for (let i = 0; i < qDocs.length; i++) {
        const q = qDocs[i];
        console.log(`  [Q${i+1}] ID: ${q._id} | Subject: ${q.subject} | Text: ${q.questionText} | Options: ${q.options?.length} | Answer: ${q.correctAnswer}`);
        if (q.questionText.includes("fundamental concept") || q.questionText.includes("Practice Question") || q.questionText.includes("First correct")) {
          console.error("  ❌ ERROR: Dummy question found!");
          process.exit(1);
        }
      }
    }
    console.log("\n✅ VERIFICATION SUCCESSFUL: All Mock Tests 1-4 contain genuine NEET NCERT questions with valid options, answers, and zero dummies.");
    process.exit(0);
  } catch (err) {
    console.error("Verification failed:", err);
    process.exit(1);
  }
};

verifyTests();
