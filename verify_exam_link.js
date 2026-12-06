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
    
    // Ensure all NEET_UG practice & PYQ questions have their exam ObjectId correctly set to neetExam._id
    if (neetExam) {
      const res = await Question.updateMany(
        { examCode: "NEET_UG" },
        { $set: { exam: neetExam._id } }
      );
      console.log("Matched and updated NEET_UG questions with exam ObjectId:", res);
    }

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

run();
