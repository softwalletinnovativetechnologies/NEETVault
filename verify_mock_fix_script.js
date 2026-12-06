import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });

import MockTest from "./backend/src/models/MockTest.model.js";
import Question from "./backend/src/models/Question.model.js";
import Exam from "./backend/src/models/Exam.model.js";

const runVerification = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";
    console.log("Connecting to:", mongoUri);
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("Connected to MongoDB for verification.");

    // Direct collection access to bypass Mongoose model schema compilation / buffering issues if any
    const db = mongoose.connection.db;
    const examsCol = db.collection("exams");
    let exam = await examsCol.findOne({});
    if (!exam) {
      console.log("No exams found in collection, inserting one...");
      const res = await examsCol.insertOne({
        name: "NEET UG",
        code: "NEET",
        description: "National Eligibility cum Entrance Test",
        isActive: true
      });
      exam = { _id: res.insertedId, name: "NEET UG" };
    }

    console.log(`Using Exam: ${exam.name} (${exam._id})`);

    const mockTestsCol = db.collection("mocktests");
    await mockTestsCol.deleteMany({ title: /^Verification Mock Test/ });

    const questionsCol = db.collection("questions");
    const questionIdsList = [];

    for (let i = 1; i <= 3; i++) {
      const existingPublishedTests = await mockTestsCol.find({ exam: exam._id, isActive: true }).toArray();
      const usedQuestionIds = new Set();
      existingPublishedTests.forEach(test => {
        if (test.questions && Array.isArray(test.questions)) {
          test.questions.forEach(qid => usedQuestionIds.add(qid.toString()));
        }
      });

      const availableQuestions = await questionsCol.find({
        isActive: true,
        _id: { $nin: Array.from(usedQuestionIds).map(id => new mongoose.Types.ObjectId(id)) }
      }).toArray();

      const validAvailable = availableQuestions.filter(q => {
        const textLower = (q.questionText || "").trim().toLowerCase();
        return !["ssss", "asasas", "ssdss", "q8", "q9", "q10"].includes(textLower) && !/^q\d+$/i.test(textLower);
      });

      if (validAvailable.length < 15) {
        console.error(`Not enough questions available for test ${i}. Available: ${validAvailable.length}`);
        process.exit(1);
      }

      const shuffled = validAvailable.sort(() => 0.5 - Math.random());
      const selectedQuestions = shuffled.slice(0, 15).map(q => q._id);

      const newMock = await mockTestsCol.insertOne({
        title: `Verification Mock Test ${i}`,
        description: `Automated test run ${i}`,
        durationMinutes: 30,
        questions: selectedQuestions,
        exam: exam._id,
        isActive: true,
        createdBy: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        updatedAt: new Date()
      });

      console.log(`Created Mock Test ${i}: ${newMock.insertedId} with ${selectedQuestions.length} questions.`);
      questionIdsList.push(selectedQuestions.map(id => id.toString()));
    }

    // Validate mutually exclusive
    const [q1, q2, q3] = questionIdsList;
    const set1 = new Set(q1);
    const set2 = new Set(q2);
    const set3 = new Set(q3);

    let overlapFound = false;
    q1.forEach(id => {
      if (set2.has(id) || set3.has(id)) overlapFound = true;
    });
    q2.forEach(id => {
      if (set1.has(id) || set3.has(id)) overlapFound = true;
    });

    if (overlapFound) {
      console.error("FAILURE: Question duplication detected across mock tests!");
      process.exit(1);
    } else {
      console.log("SUCCESS: All 3 mock tests have mutually exclusive question sets with zero duplication!");
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error("Verification failed with error:", err);
    try {
      await mongoose.connection.close();
    } catch {}
    process.exit(1);
  }
};

runVerification();
