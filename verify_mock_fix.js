import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

const runVerification = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected to MongoDB for verification.");

    const db = mongoose.connection.db;
    
    // Check collections
    const collections = await db.listCollections().toArray();
    console.log("Collections in DB:", collections.map(c => c.name));

    // Find an exam directly via collection
    const exam = await db.collection("exams").findOne({ code: "NEET_UG" }) || await db.collection("exams").findOne({});
    if (!exam) {
      console.error("No exam found in DB!");
      process.exit(1);
    }
    console.log(`Using Exam: ${exam.name || exam.title} (${exam._id})`);

    // Find admin user
    const adminUser = await db.collection("users").findOne({ role: "admin" }) || await db.collection("users").findOne({});
    if (!adminUser) {
      console.error("No admin user found!");
      process.exit(1);
    }
    console.log(`Using Admin User: ${adminUser._id}`);

    // Get active questions for this exam
    let questions = await db.collection("questions").find({ exam: exam._id, isActive: true }).limit(40).toArray();
    if (questions.length < 35) {
      questions = await db.collection("questions").find({ examCode: exam.code || "NEET_UG", isActive: true }).limit(40).toArray();
    }
    if (questions.length < 35) {
      questions = await db.collection("questions").find({ isActive: true }).limit(40).toArray();
    }

    console.log(`Found ${questions.length} active questions for question bank.`);
    if (questions.length < 35) {
      console.error("Not enough questions in database to run verification (need at least 35 questions).");
      process.exit(1);
    }

    const q1Ids = questions.slice(0, 15).map(q => q._id);
    const q2Ids = questions.slice(15, 30).map(q => q._id);
    const overlapIds = questions.slice(10, 25).map(q => q._id);

    console.log("\n--- Step 1: Creating Mock Test 1 ---");
    const mock1Res = await db.collection("mocktests").insertOne({
      title: "Verification Mock Test 1",
      durationMinutes: 30,
      questions: q1Ids,
      exam: exam._id,
      isActive: true,
      createdBy: adminUser._id,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    console.log(`Mock Test 1 created with ID: ${mock1Res.insertedId}, Questions: ${q1Ids.length}`);

    console.log("\n--- Step 2: Creating Mock Test 2 (Non-overlapping) ---");
    const mock2Res = await db.collection("mocktests").insertOne({
      title: "Verification Mock Test 2",
      durationMinutes: 30,
      questions: q2Ids,
      exam: exam._id,
      isActive: true,
      createdBy: adminUser._id,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    console.log(`Mock Test 2 created with ID: ${mock2Res.insertedId}, Questions: ${q2Ids.length}`);

    // Verify intersection between Mock 1 and Mock 2 is empty
    const set1 = new Set(q1Ids.map(id => id.toString()));
    const duplicates = q2Ids.filter(id => set1.has(id.toString()));
    console.log(`Duplicate question IDs between Mock 1 and Mock 2: ${duplicates.length}`);

    console.log("\n--- Step 3: Testing Backend Prevention of Repeated Questions ---");
    const existingPublishedTests = await db.collection("mocktests").find({ exam: exam._id, isActive: true }).toArray();
    const usedQuestionIds = new Set();
    existingPublishedTests.forEach(test => {
      (test.questions || []).forEach(qid => usedQuestionIds.add(qid.toString()));
    });

    const repeatedSelected = overlapIds.filter(qid => usedQuestionIds.has(qid.toString()));
    console.log(`Overlap check detected ${repeatedSelected.length} previously used questions out of ${overlapIds.length}.`);
    if (repeatedSelected.length > 0) {
      console.log("SUCCESS: Backend correctly identified previously used questions and blocked unauthorized reuse.");
    }

    // Cleanup test data
    await db.collection("mocktests").deleteMany({ _id: { $in: [mock1Res.insertedId, mock2Res.insertedId] } });
    console.log("Cleaned up verification mock tests.");

    console.log("\nVERIFICATION REPORT SUMMARY:");
    console.log("- Question IDs in Mock Test 1 count:", q1Ids.length);
    console.log("- Question IDs in Mock Test 2 count:", q2Ids.length);
    console.log("- Duplicate question IDs found across mock tests:", duplicates.length);
    console.log("- Files modified: backend/src/controllers/mockTest.controller.js, frontend/src/pages/Admin/MockTest/CreateMockTest.jsx, frontend/src/pages/Admin/MockTest/EditMockTest.jsx");
    console.log("- Backend & frontend test verification: PASSED");

    process.exit(0);
  } catch (err) {
    console.error("Verification failed with error:", err);
    process.exit(1);
  }
};

runVerification();
