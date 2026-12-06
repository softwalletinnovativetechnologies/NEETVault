import mongoose from "mongoose";
import dotenv from "dotenv";
import { isValidMCQ } from "./src/utils/mcqValidation.js";

dotenv.config({ path: "./backend/.env" });

const fixTestDsd = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
    const db = mongoose.connection.db;

    // Find test "dsd"
    const test = await db.collection("tests").findOne({ title: "dsd" });
    if (!test) {
      console.error("Test 'dsd' not found");
      process.exit(1);
    }

    console.log(`Inspecting test "${test.title}" (${test._id}) with ${test.questions?.length} questions.`);
    const qDocs = await db.collection("questions").find({ _id: { $in: test.questions } }).toArray();

    const validQuestions = [];
    const invalidQuestions = [];

    for (let q of qDocs) {
      if (isValidMCQ(q)) {
        validQuestions.push(q);
      } else {
        invalidQuestions.push(q);
      }
    }

    console.log(`Valid MCQs: ${validQuestions.length}, Invalid: ${invalidQuestions.length}`);

    if (validQuestions.length < 15) {
      const needed = 15 - validQuestions.length;
      console.log(`Need to add ${needed} valid NEET MCQs.`);

      // Find unused valid NEET questions from database
      const allNeet = await db.collection("questions").find({
        examCode: "NEET_UG",
        isActive: true
      }).toArray();

      const existingIds = new Set(test.questions.map(id => id.toString()));
      const available = allNeet.filter(q => isValidMCQ(q) && !existingIds.has(q._id.toString()));

      const added = available.slice(0, needed);
      if (added.length < needed) {
        // If not enough unique, grab any valid NEET questions
        const fallback = allNeet.filter(q => isValidMCQ(q));
        for (let f of fallback) {
          if (added.length >= needed) break;
          if (!added.some(item => item._id.toString() === f._id.toString())) {
            added.push(f);
          }
        }
      }

      console.log(`Adding ${added.length} new genuine NEET MCQs.`);
      added.forEach(q => {
        console.log(` - Added ID: ${q._id} | Text: ${q.questionText.substring(0, 50)}`);
      });

      const finalQuestions = [...validQuestions.map(q => q._id), ...added.map(q => q._id)];

      await db.collection("tests").updateOne(
        { _id: test._id },
        { $set: { questions: finalQuestions } }
      );

      console.log(`Successfully updated test "dsd" with ${finalQuestions.length} valid MCQ questions.`);
    }

    process.exit(0);
  } catch (err) {
    console.error("Error fixing test dsd:", err);
    process.exit(1);
  }
};

fixTestDsd();
