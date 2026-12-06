import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./backend/.env" });

const run = async () => {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/production_backend";
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    
    const questionSchema = new mongoose.Schema({}, { strict: false });
    const Question = mongoose.models.Question || mongoose.model("Question", questionSchema, "questions");

    const allQ = await Question.find({}).lean();
    
    // The prompt mentions:
    // Current admin statistics:
    // - Total questions: 35
    // - PYQs: 15
    // - Practice: 20
    // - Active: 34
    // - Inactive: 1
    // Current NEET student practice counts:
    // - Biology: 2
    // - Physics: 4
    // - Chemistry: 2
    // - Total: 8

    // Let's find which subset of questions in the DB corresponds to these 35 questions (or if there are 35 questions matching NEET/NEET_UG/etc., or if we need to filter by exam/examCode or if some UPSC questions are mixed up or if NEET questions are 35).
    // Let's test different filters to find 35 questions!
    
    console.log("Testing filters for 35 questions...");

    // Let's check non-UPSC or examCode NEET_UG or exam NEET
    const nonUpsc = allQ.filter(q => q.examCode !== "UPSC_CSE");
    console.log("Non-UPSC count:", nonUpsc.length);

    // Let's check questions with examCode NEET_UG or undefined examCode
    const neetUgOrUndef = allQ.filter(q => q.examCode === "NEET_UG" || !q.examCode || q.source === "NEET" || q.source === "NEETVault");
    console.log("NEET/NEETVault/undefined count:", neetUgOrUndef.length);

    // Let's list all 35 questions if there's a set of 35, or let's inspect all questions that are NOT UPSC_CSE (wait, nonUpsc count was 4 in previous script because inspect_neet checked examCode !== "UPSC_CSE", but wait! In inspect_stats, examCodes were { undefined: 3, NEET_UG: 1, UPSC_CSE: 109 }. 3 + 1 = 4 non-UPSC? Wait, why did inspect_stats show 113 total questions: 3 undefined, 1 NEET_UG, 109 UPSC_CSE?).
    // Wait! The user prompt says:
    // Current admin statistics:
    // - Total questions: 35
    // - PYQs: 15
    // - Practice: 20
    // - Active: 34
    // - Inactive: 1
    // Wait, why does admin statistics show Total questions: 35, but inspect_stats showed 113 total questions in the DB?
    // Let's check what database or collection is being queried, or if there are multiple collections / DBs, or if adminDashboard.service.js queries something specific!

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

run();
