import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });
import Question from "./src/models/Question.model.js";
import Exam from "./src/models/Exam.model.js";

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault";

const UPSC_MAINS_QUESTIONS = [
  // GS Paper I
  {
    questionType: "MAINS_PRACTICE",
    examCode: "UPSC_CSE",
    examYear: 2026,
    paperCode: "MAINS_GS1",
    questionNumber: 1,
    subject: "Art and Culture",
    chapter: "Indian Architecture",
    topic: "Temple Architecture",
    questionText: "Discuss the salient features of Nagara and Dravidian styles of temple architecture in India with suitable examples. (250 words)",
    difficulty: "Medium",
    marks: 15,
    wordLimit: 250,
    source: "NEETVault UPSC Mains Practice Module",
    isActive: true
  },
  {
    questionType: "MAINS_PRACTICE",
    examCode: "UPSC_CSE",
    examYear: 2026,
    paperCode: "MAINS_GS1",
    questionNumber: 2,
    subject: "Modern Indian History",
    chapter: "Freedom Struggle",
    topic: "Socio-Religious Reform Movements",
    questionText: "How did the 19th-century socio-religious reform movements contribute to the rise of Indian nationalism? Analyze. (150 words)",
    difficulty: "Medium",
    marks: 10,
    wordLimit: 150,
    source: "NEETVault UPSC Mains Practice Module",
    isActive: true
  },
  {
    questionType: "PYQ",
    examCode: "UPSC_CSE",
    examYear: 2023,
    paperCode: "MAINS_GS1",
    questionNumber: 3,
    subject: "Indian Society",
    chapter: "Social Diversity",
    topic: "Regionalism and Globalization",
    questionText: "Indian diaspora has a decisive role to play in the geopolitics of a country. What are the major factors hindering their potential in global advocacy? (150 words)",
    difficulty: "Hard",
    marks: 10,
    wordLimit: 150,
    source: "UPSC CSE Mains 2023 - GS Paper I",
    isActive: true
  },

  // GS Paper II
  {
    questionType: "MAINS_PRACTICE",
    examCode: "UPSC_CSE",
    examYear: 2026,
    paperCode: "MAINS_GS2",
    questionNumber: 4,
    subject: "Indian Constitution",
    chapter: "Federalism & Basic Structure",
    topic: "Governor's Role",
    questionText: "Analyze the contentious issues in the Governor-State relations in India and examine the recommendations of various commissions in this regard. (250 words)",
    difficulty: "Hard",
    marks: 15,
    wordLimit: 250,
    source: "NEETVault UPSC Mains Practice Module",
    isActive: true
  },
  {
    questionType: "MAINS_PRACTICE",
    examCode: "UPSC_CSE",
    examYear: 2026,
    paperCode: "MAINS_GS2",
    questionNumber: 5,
    subject: "International Relations",
    chapter: "India and Neighbours",
    topic: "Indo-Pacific & QUAD",
    questionText: "Evaluate the significance of the QUAD grouping in maintaining a free and open Indo-Pacific region amid rising geopolitical tensions. (150 words)",
    difficulty: "Medium",
    marks: 10,
    wordLimit: 150,
    source: "NEETVault UPSC Mains Practice Module",
    isActive: true
  },

  // GS Paper III
  {
    questionType: "MAINS_PRACTICE",
    examCode: "UPSC_CSE",
    examYear: 2026,
    paperCode: "MAINS_GS3",
    questionNumber: 6,
    subject: "Indian Economy",
    chapter: "Inclusive Growth",
    topic: "Agriculture & Supply Chain",
    questionText: "What are the key bottlenecks in agricultural supply chains in India? Discuss how digital agriculture and e-NAM can revolutionize farm marketing. (250 words)",
    difficulty: "Medium",
    marks: 15,
    wordLimit: 250,
    source: "NEETVault UPSC Mains Practice Module",
    isActive: true
  },
  {
    questionType: "MAINS_PRACTICE",
    examCode: "UPSC_CSE",
    examYear: 2026,
    paperCode: "MAINS_GS3",
    questionNumber: 7,
    subject: "Environment & Security",
    chapter: "Climate Change",
    topic: "Renewable Energy & Net Zero",
    questionText: "Examine India's Panchamrit commitments at COP26 and the roadmap towards achieving net-zero carbon emissions by 2070. (150 words)",
    difficulty: "Medium",
    marks: 10,
    wordLimit: 150,
    source: "NEETVault UPSC Mains Practice Module",
    isActive: true
  },

  // GS Paper IV
  {
    questionType: "MAINS_PRACTICE",
    examCode: "UPSC_CSE",
    examYear: 2026,
    paperCode: "MAINS_GS4",
    questionNumber: 8,
    subject: "Ethics and Integrity",
    chapter: "Foundational Values",
    topic: "Public Service Values",
    questionText: "What do you understand by 'emotional intelligence' and why is it considered a crucial foundational attribute for civil servants in decision-making? (150 words)",
    difficulty: "Medium",
    marks: 10,
    wordLimit: 150,
    source: "NEETVault UPSC Mains Practice Module",
    isActive: true
  },
  {
    questionType: "MAINS_PRACTICE",
    examCode: "UPSC_CSE",
    examYear: 2026,
    paperCode: "MAINS_GS4",
    questionNumber: 9,
    subject: "Ethics and Human Interface",
    chapter: "Ethics in Public Administration",
    topic: "Probity in Governance",
    questionText: "Corruption is not merely a legal issue but a deeply ethical and moral crisis in society. Discuss measures to foster probity and ethical governance in public life. (250 words)",
    difficulty: "Hard",
    marks: 15,
    wordLimit: 250,
    source: "NEETVault UPSC Mains Practice Module",
    isActive: true
  },

  // Essay
  {
    questionType: "MAINS_PRACTICE",
    examCode: "UPSC_CSE",
    examYear: 2026,
    paperCode: "MAINS_ESSAY",
    questionNumber: 10,
    subject: "Essay",
    chapter: "Philosophical & Socio-Economic Essay",
    topic: "Wisdom and Knowledge",
    questionText: "Write an essay on the following topic: 'With great power comes great responsibility: The ethical dilemma of modern technological advancement.' (1000-1200 words)",
    difficulty: "Hard",
    marks: 125,
    wordLimit: 1200,
    source: "NEETVault UPSC Mains Practice Module",
    isActive: true
  }
];

async function seedMainsQuestions() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB for UPSC Mains Question Seeding.");

    const upscExam = await Exam.findOne({ code: "UPSC_CSE" });
    if (!upscExam) {
      console.error("UPSC_CSE exam not found. Please run seedExams first.");
      process.exit(1);
    }

    for (const q of UPSC_MAINS_QUESTIONS) {
      q.exam = upscExam._id;
      await Question.findOneAndUpdate(
        { examCode: "UPSC_CSE", paperCode: q.paperCode, questionNumber: q.questionNumber },
        { $set: q },
        { upsert: true, new: true }
      );
      console.log(`Seeded/Updated Mains Question [${q.paperCode}]: ${q.questionText.substring(0, 45)}...`);
    }

    console.log("✅ Successfully seeded UPSC Mains practice and PYQ questions across GS I-IV and Essay.");
    process.exit(0);
  } catch (err) {
    console.error("Error seeding UPSC Mains questions:", err);
    process.exit(1);
  }
}

seedMainsQuestions();
