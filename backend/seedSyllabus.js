import dotenv from "dotenv";
import mongoose from "mongoose";
import UPSCSyllabus from "./src/models/UPSCSyllabus.model.js";
import Exam from "./src/models/Exam.model.js";

dotenv.config();

const seedSyllabus = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");

    const upscExam = await Exam.findOne({ code: "UPSC_CSE" });
    if (!upscExam) {
      console.error("❌ UPSC CSE Exam not found. Seed exams first.");
      process.exit(1);
    }

    const syllabusData = [
      {
        exam: upscExam._id,
        paper: "PRELIMS_GS1",
        subject: "History of India and Indian National Movement",
        topics: [
          { name: "Ancient Indian History", description: "From Indus Valley to Post-Gupta period" },
          { name: "Medieval Indian History", description: "Delhi Sultanate, Mughal Empire, Regional Kingdoms" },
          { name: "Modern Indian History", description: "1857 Revolt, Indian National Congress, Freedom Struggle" }
        ]
      },
      {
        exam: upscExam._id,
        paper: "PRELIMS_CSAT",
        subject: "Comprehension and Logical Reasoning",
        topics: [
          { name: "Reading Comprehension", description: "Passage analysis and inference" },
          { name: "Logical Reasoning", description: "Analytical ability and problem solving" }
        ]
      },
      {
        exam: upscExam._id,
        paper: "MAINS_GS1",
        subject: "Indian Heritage and Culture",
        topics: [
          { name: "Art and Culture", description: "Indian art forms, literature and architecture" },
          { name: "Modern History", description: "Modern Indian history from about the middle of the eighteenth century until the present" }
        ]
      },
      {
        exam: upscExam._id,
        paper: "MAINS_GS2",
        subject: "Governance and Constitution",
        topics: [
          { name: "Indian Constitution", description: "Historical underpinnings, evolution, features, amendments" },
          { name: "Governance", description: "Government policies and interventions" }
        ]
      },
      {
        exam: upscExam._id,
        paper: "MAINS_GS3",
        subject: "Economy and Technology",
        topics: [
          { name: "Indian Economy", description: "Issues relating to planning, mobilization of resources, growth" },
          { name: "Science and Technology", description: "Developments and their applications" }
        ]
      },
      {
        exam: upscExam._id,
        paper: "MAINS_GS4",
        subject: "Ethics, Integrity and Aptitude",
        topics: [
          { name: "Ethics and Human Interface", description: "Essence, determinants and consequences of Ethics in human actions" },
          { name: "Aptitude", description: "Foundational values for Civil Service" }
        ]
      }
    ];

    for (const item of syllabusData) {
      await UPSCSyllabus.findOneAndUpdate(
        { exam: item.exam, paper: item.paper, subject: item.subject },
        { $set: item },
        { upsert: true, new: true }
      );
      console.log(`✅ Syllabus item ${item.paper} - ${item.subject} processed.`);
    }

    console.log("✅ UPSC Syllabus seeded successfully.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seedSyllabus();
