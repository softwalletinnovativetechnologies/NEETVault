import dotenv from "dotenv";
import mongoose from "mongoose";
import Exam from "./src/models/Exam.model.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

const EXAMS = [
  { name: "NEET UG", code: "NEET_UG", description: "National Eligibility cum Entrance Test (Undergraduate)", category: "Medical", displayOrder: 1 },
  { name: "JEE Main", code: "JEE_MAIN", description: "Joint Entrance Examination Main", category: "Engineering", displayOrder: 2 },
  { name: "JEE Advanced", code: "JEE_ADVANCED", description: "Joint Entrance Examination Advanced", category: "Engineering", displayOrder: 3 },
  {
    name: "UPSC CSE",
    code: "UPSC_CSE",
    description: "Union Public Service Commission Civil Services Examination",
    category: "Civil Services",
    displayOrder: 4,
    papers: [
      { code: "UPSC_PRELIMS_GS1", name: "Prelims GS Paper I", type: "PRELIMS" },
      { code: "UPSC_PRELIMS_CSAT", name: "Prelims CSAT Paper II", type: "PRELIMS" },
      { code: "UPSC_MAINS_ESSAY", name: "Mains Essay", type: "MAINS" },
      { code: "UPSC_MAINS_GS1", name: "Mains GS Paper I", type: "MAINS" },
      { code: "UPSC_MAINS_GS2", name: "Mains GS Paper II", type: "MAINS" },
      { code: "UPSC_MAINS_GS3", name: "Mains GS Paper III", type: "MAINS" },
      { code: "UPSC_MAINS_GS4", name: "Mains GS Paper IV", type: "MAINS" },
      { code: "UPSC_MAINS_OPTIONAL", name: "Mains Optional Subject", type: "MAINS" },
      { code: "UPSC_MAINS_LANGUAGE", name: "Applicable Language Paper", type: "MAINS" }
    ]
  },
];

const seedExams = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected to:", MONGO_URI);

    for (const exam of EXAMS) {
      await Exam.findOneAndUpdate(
        { code: exam.code },
        { $set: exam },
        { upsert: true, new: true }
      );
      console.log(`✅ Exam ${exam.name} processed.`);
    }

    console.log("✅ All exams seeded successfully.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seedExams();
