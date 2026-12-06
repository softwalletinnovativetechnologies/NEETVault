import dotenv from "dotenv";
import mongoose from "mongoose";
import UPSCSyllabus from "./src/models/UPSCSyllabus.model.js";
import Exam from "./src/models/Exam.model.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

async function seedSyllabus() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected to:", MONGO_URI);

    const upscExam = await Exam.findOne({ code: "UPSC_CSE" });
    if (!upscExam) {
      console.error("❌ UPSC_CSE exam not found");
      process.exit(1);
    }

    const syllabusData = [
      {
        paper: "PRELIMS_GS1",
        subject: "General Studies Paper I",
        topics: [
          { name: "Current events of national and international importance" },
          { name: "History of India and Indian National Movement" },
          { name: "Indian and World Geography" },
          { name: "Indian Polity and Governance" },
          { name: "Economic and Social Development" },
          { name: "General issues on Environmental ecology, Bio-diversity and Climate Change" },
          { name: "General Science" }
        ]
      },
      {
        paper: "PRELIMS_CSAT",
        subject: "CSAT Paper II",
        topics: [
          { name: "Comprehension" },
          { name: "Interpersonal skills including communication skills" },
          { name: "Logical reasoning and analytical ability" },
          { name: "Decision making and problem solving" },
          { name: "General mental ability" },
          { name: "Basic numeracy" },
          { name: "Data interpretation" }
        ]
      },
      {
        paper: "MAINS_GS1",
        subject: "General Studies I",
        topics: [
          { name: "Indian Heritage and Culture" },
          { name: "History of the World and Society" },
          { name: "Geography of the World and Society" }
        ]
      },
      {
        paper: "MAINS_GS2",
        subject: "General Studies II",
        topics: [
          { name: "Constitution, Polity, Social Justice" },
          { name: "Governance" },
          { name: "International Relations" }
        ]
      },
      {
        paper: "MAINS_GS3",
        subject: "General Studies III",
        topics: [
          { name: "Technology, Economic Development, Bio-diversity, Environment, Security and Disaster Management" }
        ]
      },
      {
        paper: "MAINS_GS4",
        subject: "General Studies IV",
        topics: [
          { name: "Ethics, Integrity and Aptitude" }
        ]
      },
      {
        paper: "MAINS_ESSAY",
        subject: "Essay",
        topics: [
          { name: "Candidates may be required to write essays on multiple topics" }
        ]
      }
    ];

    for (const item of syllabusData) {
      await UPSCSyllabus.findOneAndUpdate(
        { exam: upscExam._id, paper: item.paper },
        { $set: { ...item, exam: upscExam._id, isActive: true } },
        { upsert: true, new: true }
      );
      console.log(`✅ Syllabus for ${item.paper} seeded.`);
    }

    console.log("✅ UPSC Syllabus seeded successfully.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seedSyllabus();
