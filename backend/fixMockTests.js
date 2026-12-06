import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
    const db = mongoose.connection.db;
    const neetExam = await db.collection("exams").findOne({ code: "NEET_UG" });

    // 1. Delete dummy/placeholder questions
    const del = await db.collection("questions").deleteMany({
      $or: [
        { questionText: /fundamental concept/i },
        { questionText: /Practice Question/i },
        { questionText: /First correct or plausible option/i },
        { questionText: /Calculate or analyze/i }
      ]
    });
    console.log("Deleted dummy questions count:", del.deletedCount);

    const allQ = await db.collection("questions").find({ examCode: "NEET_UG", isActive: true }).toArray();
    const valid = allQ.filter(q => q.options && q.options.length === 4 && q.correctAnswer);
    console.log("Valid genuine NEET questions available:", valid.length);

    const tests = await db.collection("tests").find({}).toArray();
    const target = tests.filter(t => /mock test\s*[1-4]/i.test(t.title || ""));
    console.log("Target mock tests found:", target.length);

    let used = new Set();
    for (let t of target) {
      let pool = valid.filter(q => !used.has(q._id.toString()));
      if (pool.length < 15) {
        pool = valid;
      }
      const shuffled = pool.sort(() => 0.5 - Math.random());
      const assigned = shuffled.slice(0, 15).map(q => q._id);
      assigned.forEach(id => used.add(id.toString()));

      await db.collection("tests").updateOne(
        { _id: t._id },
        { $set: { questions: assigned, exam: neetExam._id } }
      );
      console.log(`Updated mock test "${t.title}" (${t._id}) with ${assigned.length} questions.`);
    }

    console.log("Successfully fixed all mock tests and removed dummy questions.");
    process.exit(0);
  } catch (err) {
    console.error("Error fixing mock tests:", err);
    process.exit(1);
  }
};

run();
