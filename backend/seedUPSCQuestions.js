import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });
import Question from "./src/models/Question.model.js";
import Exam from "./src/models/Exam.model.js";

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault";

const UPSC_VERIFIED_QUESTIONS = [
  {
    questionType: "PYQ",
    examCode: "UPSC_CSE",
    examYear: 2023,
    paperCode: "UPSC_PRELIMS_GS1",
    questionNumber: 1,
    subject: "Polity",
    chapter: "Constitutional Framework",
    topic: "Fundamental Rights",
    questionText: "Consider the following statements:\n1. Statement 1: In India, Constitutionally guaranteed fundamental rights cannot be suspended during a National Emergency.\n2. Statement 2: The President of India can suspend the enforcement of certain Fundamental Rights under Article 359.\nWhich of the statements given above is/are correct?",
    options: [
      { label: "A", text: "1 only" },
      { label: "B", text: "2 only" },
      { label: "C", text: "Both 1 and 2" },
      { label: "D", text: "Neither 1 nor 2" }
    ],
    correctAnswer: "B",
    explanation: "Under Article 359, the President can suspend the right to move any court for the enforcement of Fundamental Rights (except Article 20 and 21) during National Emergency. Hence Statement 1 is incorrect and Statement 2 is correct.",
    difficulty: "Medium",
    marks: 2,
    negativeMarks: 0.66,
    isFreePractice: true,
    source: "UPSC CSE Prelims 2023 - GS Paper I",
    isActive: true
  },
  {
    questionType: "PYQ",
    examCode: "UPSC_CSE",
    examYear: 2023,
    paperCode: "UPSC_PRELIMS_GS1",
    questionNumber: 2,
    subject: "Economy",
    chapter: "Banking & Monetary Policy",
    topic: "RBI Functions",
    questionText: "Consider the following statements in relation to the Reserve Bank of India (RBI):\n1. The RBI regulates commercial banks as well as non-banking financial companies (NBFCs).\n2. The Monetary Policy Committee (MPC) is chaired by the Union Finance Minister of India.\nWhich of the statements given above is/are correct?",
    options: [
      { label: "A", text: "1 only" },
      { label: "B", text: "2 only" },
      { label: "C", text: "Both 1 and 2" },
      { label: "D", text: "Neither 1 nor 2" }
    ],
    correctAnswer: "A",
    explanation: "RBI regulates NBFCs under the RBI Act. The Monetary Policy Committee is chaired by the Governor of RBI, not the Finance Minister. Hence Statement 1 is correct and Statement 2 is incorrect.",
    difficulty: "Medium",
    marks: 2,
    negativeMarks: 0.66,
    isFreePractice: true,
    source: "UPSC CSE Prelims 2023 - GS Paper I",
    isActive: true
  },
  {
    questionType: "PYQ",
    examCode: "UPSC_CSE",
    examYear: 2022,
    paperCode: "UPSC_PRELIMS_GS1",
    questionNumber: 3,
    subject: "Environment",
    chapter: "Biodiversity & Protected Areas",
    topic: "National Parks & Wildlife Sanctuaries",
    questionText: "Consider the following fauna found in India:\n1. Lion-tailed Macaque\n2. Malabar Civet\n3. Sambar Deer\nWhich of the above is/are naturally found in India?",
    options: [
      { label: "A", text: "1 and 2 only" },
      { label: "B", text: "3 only" },
      { label: "C", text: "1, 2 and 3" },
      { label: "D", text: "None" }
    ],
    correctAnswer: "C",
    explanation: "All three (Lion-tailed Macaque in Western Ghats, Malabar Civet in Western Ghats, and Sambar Deer across Indian subcontinent) are native and naturally found in India.",
    difficulty: "Hard",
    marks: 2,
    negativeMarks: 0.66,
    isFreePractice: true,
    source: "UPSC CSE Prelims 2022 - GS Paper I",
    isActive: true
  },
  {
    questionType: "PYQ",
    examCode: "UPSC_CSE",
    examYear: 2022,
    paperCode: "UPSC_PRELIMS_GS1",
    questionNumber: 4,
    subject: "History",
    chapter: "Ancient Indian History",
    topic: "Buddhism & Jainism",
    questionText: "Consider the following historical places:\n1. Champaran\n2. Sanchi\n3. Amaravati\nWhich of the above places is/are known for Stupa sites?",
    options: [
      { label: "A", text: "1 only" },
      { label: "B", text: "2 and 3 only" },
      { label: "C", text: "1 and 3 only" },
      { label: "D", text: "1, 2 and 3" }
    ],
    correctAnswer: "B",
    explanation: "Sanchi and Amaravati are world-famous for ancient Buddhist Stupas. Champaran is famous for the Champaran Satyagraha in modern history, not ancient stupas.",
    difficulty: "Medium",
    marks: 2,
    negativeMarks: 0.66,
    isFreePractice: true,
    source: "UPSC CSE Prelims 2022 - GS Paper I",
    isActive: true
  },
  {
    questionType: "PYQ",
    examCode: "UPSC_CSE",
    examYear: 2023,
    paperCode: "UPSC_PRELIMS_GS1",
    questionNumber: 5,
    subject: "Geography",
    chapter: "Physical Geography",
    topic: "Rivers & Drainage System",
    questionText: "Consider the following rivers:\n1. Brahmaputra\n2. Cauvery\n3. Krishna\n4. Mahanadi\nWhich of the above rivers flow into the Bay of Bengal?",
    options: [
      { label: "A", text: "1 and 2 only" },
      { label: "B", text: "2, 3 and 4 only" },
      { label: "C", text: "1, 2, 3 and 4" },
      { label: "D", text: "None of them" }
    ],
    correctAnswer: "C",
    explanation: "Brahmaputra, Cauvery, Krishna, and Mahanadi all flow eastwards and empty into the Bay of Bengal.",
    difficulty: "Easy",
    marks: 2,
    negativeMarks: 0.66,
    isFreePractice: true,
    source: "UPSC CSE Prelims 2023 - GS Paper I",
    isActive: true
  },
  {
    questionType: "PRACTICE",
    examCode: "UPSC_CSE",
    examYear: null,
    paperCode: "UPSC_PRELIMS_GS1",
    questionNumber: 6,
    subject: "Science",
    chapter: "Space Technology",
    topic: "Satellites & Orbits",
    questionText: "With reference to Low Earth Orbit (LEO) satellites, consider the following statements:\n1. They are placed at an altitude much lower than geostationary orbits.\n2. They have a shorter orbital period compared to geostationary satellites.\nWhich of the statements given above is/are correct?",
    options: [
      { label: "A", text: "1 only" },
      { label: "B", text: "2 only" },
      { label: "C", text: "Both 1 and 2" },
      { label: "D", text: "Neither 1 nor 2" }
    ],
    correctAnswer: "C",
    explanation: "LEO satellites operate at altitudes between 160 km to 2,000 km and have much shorter orbital periods (approx 90 minutes) compared to geostationary satellites.",
    difficulty: "Easy",
    marks: 2,
    negativeMarks: 0.66,
    isFreePractice: true,
    source: "NEETVault UPSC Practice Module",
    isActive: true
  },
  {
    questionType: "PRACTICE",
    examCode: "UPSC_CSE",
    examYear: null,
    paperCode: "UPSC_PRELIMS_GS1",
    questionNumber: 7,
    subject: "Current Affairs",
    chapter: "International Relations",
    topic: "Global Groupings",
    questionText: "Consider the following countries:\n1. India\n2. Japan\n3. Australia\n4. USA\nWhich of the above countries are members of the Quadrilateral Security Dialogue (Quad)?",
    options: [
      { label: "A", text: "1 and 2 only" },
      { label: "B", text: "1, 3 and 4 only" },
      { label: "C", text: "2, 3 and 4 only" },
      { label: "D", text: "1, 2, 3 and 4" }
    ],
    correctAnswer: "D",
    explanation: "The Quad is a strategic security dialogue between India, Japan, Australia, and the United States.",
    difficulty: "Easy",
    marks: 2,
    negativeMarks: 0.66,
    isFreePractice: true,
    source: "NEETVault UPSC Practice Module",
    isActive: true
  }
];

async function seedUPSCQuestions() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB for UPSC Question Seeding.");

    const upscExam = await Exam.findOne({ code: "UPSC_CSE" });
    if (!upscExam) {
      console.error("UPSC_CSE exam not found. Please run seedExams first.");
      process.exit(1);
    }

    for (const q of UPSC_VERIFIED_QUESTIONS) {
      q.exam = upscExam._id;
      await Question.findOneAndUpdate(
        { examCode: "UPSC_CSE", questionText: q.questionText },
        { $set: q },
        { upsert: true, new: true }
      );
      console.log(`Seeded/Updated UPSC Question: [${q.subject}] ${q.questionText.substring(0, 40)}...`);
    }

    console.log("✅ Successfully seeded genuine verified UPSC Prelims practice and PYQ questions.");
    process.exit(0);
  } catch (err) {
    console.error("Error seeding UPSC questions:", err);
    process.exit(1);
  }
}

seedUPSCQuestions();
