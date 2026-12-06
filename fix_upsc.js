
const mongoose = require("mongoose");
const path = require("path");

// Use absolute path to the model
const QuestionModule = require(path.join(__dirname, "backend/src/models/Question.model.js"));
const Question = QuestionModule.default || QuestionModule;

async function fixQuestions() {
  try {
    // Connect to MongoDB
    await mongoose.connect("mongodb://localhost:27017/neetvault");
    console.log("Connected to MongoDB");
    
    // Use the native collection to bypass Mongoose buffering issues
    const db = mongoose.connection.db;
    const questionsCollection = db.collection("questions");
    
    const cursor = questionsCollection.find({ examCode: "UPSC_CSE" });
    const questions = await cursor.toArray();
    
    console.log(`Found ${questions.length} questions`);
    
    let fixed = 0;
    let removed = 0;
    let flagged = 0;

    for (const q of questions) {
      // Remove non-MCQ (if it has MAINS in paperCode)
      if (q.paperCode && q.paperCode.includes("MAINS")) {
        await questionsCollection.deleteOne({ _id: q._id });
        removed++;
        continue;
      }

      // Check options for PRELIMS
      if (q.paperCode && q.paperCode.includes("PRELIMS")) {
        if (!q.options || q.options.length !== 4) {
          // Flag for review if cannot be fixed
          await questionsCollection.updateOne({ _id: q._id }, { $set: { isActive: false } });
          flagged++;
        }
      }
    }

    console.log(`Fixed: ${fixed}, Removed: ${removed}, Flagged: ${flagged}`);
  } catch (error) {
    console.error(error);
  } finally {
    process.exit();
  }
}

fixQuestions();
