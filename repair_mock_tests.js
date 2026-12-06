import mongoose from "mongoose";
import dotenv from "dotenv";
import { isValidMCQ } from "./backend/src/utils/mcqValidation.js";

dotenv.config({ path: "./backend/.env" });

const repairDirectNative = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";
    console.log("Connecting to MongoDB:", mongoUri);
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected successfully.");

    const db = mongoose.connection.db;
    const testsColl = db.collection("tests");
    const questionsColl = db.collection("questions");
    
    const mockTests = await testsColl.find({}).toArray();
    console.log(`Found ${mockTests.length} mock tests in 'tests' collection.`);

    for (const test of mockTests) {
      console.log(`\nInspecting Mock Test: "${test.title}" (${test._id})`);
      const assignedIds = (test.questions || []).map(id => new mongoose.Types.ObjectId(id));
      console.log(`Current assigned questions count: ${assignedIds.length}`);

      const rawQuestions = await questionsColl.find({ _id: { $in: assignedIds } }).toArray();
      const validQuestions = [];
      let invalidCount = 0;

      for (const q of rawQuestions) {
        if (q && isValidMCQ(q)) {
          validQuestions.push(q._id);
        } else {
          invalidCount++;
          console.log(`❌ Removing invalid/descriptive question: ${q?._id} - "${(q?.questionText || "").substring(0, 50)}..."`);
        }
      }

      console.log(`Valid questions retained: ${validQuestions.length}, Invalid removed: ${invalidCount}`);

      if (validQuestions.length < 15) {
        const needed = 15 - validQuestions.length;
        console.log(`Looking for ${needed} replacement valid MCQs${test.exam ? ` for exam: ${test.exam}` : ""}`);
        const existingIds = new Set(validQuestions.map(id => id.toString()));
        
        const query = { isActive: true, _id: { $nin: Array.from(existingIds).map(id => new mongoose.Types.ObjectId(id)) } };
        if (test.exam) query.exam = test.exam;

        const eligibleQuestions = await questionsColl.find(query).toArray();
        const strictValid = eligibleQuestions.filter(q => isValidMCQ(q));
        const shuffled = strictValid.sort(() => 0.5 - Math.random());
        const replacements = shuffled.slice(0, needed);

        for (const rep of replacements) {
          validQuestions.push(rep._id);
          console.log(`✅ Added replacement valid MCQ: ${rep._id} - "${(rep.questionText || "").substring(0, 50)}..."`);
        }
      }

      const finalQuestions = validQuestions.slice(0, 20);
      await testsColl.updateOne(
        { _id: test._id },
        { $set: { questions: finalQuestions } }
      );
      console.log(`✨ Successfully repaired Mock Test "${test.title}". Final valid question count: ${finalQuestions.length}`);
    }

    console.log("\nAll mock tests successfully audited and repaired via native collection!");
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Error repairing mock tests:", err);
    try { await mongoose.disconnect(); } catch {}
    process.exit(1);
  }
};

repairDirectNative();
