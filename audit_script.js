import mongoose from "mongoose";
import dotenv from "dotenv";
import MockTest from "./backend/src/models/MockTest.model.js";
import Question from "./backend/src/models/Question.model.js";
import Exam from "./backend/src/models/Exam.model.js";

dotenv.config({ path: "./backend/.env" });

const run = async () => {
  try {
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault";
    console.log("Connecting to:", uri);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected successfully.\n");

    const tests = await MockTest.find({}).lean();
    console.log(`Found ${tests.length} mock tests.`);

    for (const test of tests) {
      console.log(`\n==================================================`);
      console.log(`Mock Test ID: ${test._id}`);
      console.log(`Title: ${test.title}`);
      console.log(`Exam ID: ${test.exam}`);
      const questionIds = test.questions || [];
      console.log(`Question references count: ${questionIds.length}`);

      const questions = await Question.find({ _id: { $in: questionIds } }).lean();
      console.log(`Retrieved questions from Question collection: ${questions.length}`);

      let invalidCount = 0;
      let missingOptionsCount = 0;

      questionIds.forEach((qid, idx) => {
        const q = questions.find(item => item._id.toString() === qid.toString());
        if (!q) {
          console.log(`  [${idx}] QID ${qid} NOT FOUND in Question collection!`);
          invalidCount++;
          missingOptionsCount++;
          return;
        }
        const hasOptions = q.options && q.options.length >= 4;
        const isDescriptive = q.type === 'descriptive' || q.questionType === 'descriptive' || !hasOptions;
        
        if (isDescriptive || !hasOptions || q.correctAnswer === undefined || q.correctAnswer === null) {
          invalidCount++;
          if (!hasOptions) missingOptionsCount++;
          console.log(`  [${idx}] INVALID/UPSC Q: ${q._id}`);
          console.log(`       Text: ${(q.questionText || '').substring(0, 80)}...`);
          console.log(`       Type: ${q.type || q.questionType}, Options: ${q.options ? q.options.length : 0}, CorrectAns: ${q.correctAnswer}, ExamCode: ${q.examCode}`);
        }
      });

      console.log(`Summary for ${test.title}: Invalid Removed: ${invalidCount}, Missing Options: ${missingOptionsCount}, Valid: ${questionIds.length - invalidCount}`);
    }

    await mongoose.disconnect();
  } catch (err) {
    console.error("Error:", err);
  }
};

run();
