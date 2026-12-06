import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

const run = async () => {
  try {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    
    const questionSchema = new mongoose.Schema({}, { strict: false });
    const Question = mongoose.models.Question || mongoose.model("Question", questionSchema, "questions");

    const neetExam = await mongoose.model("Exam", new mongoose.Schema({}, { strict: false }), "exams").findOne({ code: "NEET_UG" });
    if (!neetExam) {
      console.error("NEET_UG exam doc not found!");
      process.exit(1);
    }

    console.log("NEET_UG Exam ObjectId:", neetExam._id);

    // Let's update the 4 legacy / unassigned practice/PYQ questions that belong to NEET:
    // [1], [2], [3], [4] in breakdown_35 (IDs: 6b0d6c64ce7b6509ff220c88, 6b0e63bc36aec0f064089b75, 6b0e7567a7d56c6386a6e898, 6b0e7567a7d56c6386a6e899, and [5] 6b0e7567a7d56c6386a6e89a)
    // Wait, let's check which questions have examCode: undefined or missing exam.
    const result = await Question.updateMany(
      { examCode: { $exists: false } },
      { $set: { examCode: "NEET_UG", exam: neetExam._id, isPublished: true } }
    );
    console.log("Updated unassigned questions with examCode undefined:", result);

    const resultNull = await Question.updateMany(
      { examCode: null },
      { $set: { examCode: "NEET_UG", exam: neetExam._id, isPublished: true } }
    );
    console.log("Updated unassigned questions with examCode null:", resultNull);

    // Also check if any question has isPublished: undefined
    const resultPub = await Question.updateMany(
      { isPublished: { $exists: false } },
      { $set: { isPublished: true } }
    );
    console.log("Updated questions with isPublished undefined:", resultPub);

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

run();
