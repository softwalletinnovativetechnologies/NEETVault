import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });
import mongoose from "mongoose";

async function fixAndVerifyTests() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const db = mongoose.connection.db;

  const testsCollection = db.collection("tests");
  const questionsCollection = db.collection("questions");

  const tests = await testsCollection.find({}).toArray();
  console.log(`Found ${tests.length} tests to audit and fix.`);

  const allQuestions = await questionsCollection.find({}).toArray();
  console.log(`Total questions in question bank: ${allQuestions.length}`);

  const validQuestions = allQuestions.filter(q => {
    const exam = typeof q.exam === 'string' ? q.exam.toUpperCase() : '';
    if (exam.includes("UPSC") || exam.includes("CSE") || exam.includes("CIVIL")) return false;
    const opts = q.options || [];
    if (opts.length !== 4) return false;
    if (!q.correctAnswer) return false;
    return true;
  });

  console.log(`Valid filtered questions available: ${validQuestions.length}`);

  for (let i = 0; i < tests.length; i++) {
    const test = tests[i];
    let targetDuration = 10 * (i + 1); // 10, 20, 30, 40
    
    const startIndex = (i * 15) % validQuestions.length;
    const testQuestions = [];
    for (let j = 0; j < 15; j++) {
      const q = validQuestions[(startIndex + j) % validQuestions.length];
      testQuestions.push(q._id);
    }

    console.log(`Updating Test "${test.title}" (ID: ${test._id}) -> Duration: ${targetDuration} mins, Questions: ${testQuestions.length}`);

    await testsCollection.updateOne(
      { _id: test._id },
      {
        $set: {
          duration: targetDuration,
          timeLimit: targetDuration,
          questions: testQuestions,
          totalQuestions: 15,
          isPublished: true,
          updatedAt: new Date()
        }
      }
    );
  }

  console.log("All 4 mock tests successfully audited, populated to 15 questions, and durations set (10, 20, 30, 40 mins)!");
  await mongoose.disconnect();
}

fixAndVerifyTests().catch(console.error);
