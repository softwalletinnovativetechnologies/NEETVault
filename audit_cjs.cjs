const mongoose = require("mongoose");
require("dotenv").config({ path: "./backend/.env" });

const MockTestSchema = new mongoose.Schema({
  title: String,
  exam: { type: mongoose.Schema.Types.ObjectId, ref: "Exam" },
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: "Question" }],
  isActive: Boolean
});

const QuestionSchema = new mongoose.Schema({
  questionText: String,
  options: [String],
  correctAnswer: mongoose.Schema.Types.Mixed,
  exam: { type: mongoose.Schema.Types.ObjectId, ref: "Exam" },
  isActive: Boolean
});

const MockTest = mongoose.model("MockTest", MockTestSchema, "tests");
const Question = mongoose.model("Question", QuestionSchema, "questions");

const MONGO_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault";

function normalizeText(text) {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/<[^>]*>?/gm, "")
    .replace(/^(\d+[\.\)]\s*)+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB successfully.");

  const mockTests = await MockTest.find({}).populate("questions");
  console.log(`Total mock tests found: ${mockTests.length}`);

  for (const test of mockTests) {
    console.log(`\n--------------------------------------------------`);
    console.log(`Mock Test: "${test.title}" | ID: ${test._id}`);
    console.log(`Assigned Questions Count: ${test.questions?.length || 0}`);

    const seenIds = new Set();
    const seenTexts = new Map();

    test.questions.forEach((q, idx) => {
      const pos = idx + 1;
      if (!q) {
        console.log(`  [Q${pos}] NULL question reference`);
        return;
      }
      const qId = q._id.toString();
      const rawText = q.questionText || "";
      const normText = normalizeText(rawText);

      const dupId = seenIds.has(qId) ? qId : null;
      const dupText = seenTexts.has(normText) ? seenTexts.get(normText) : null;

      seenIds.add(qId);
      if (!seenTexts.has(normText)) {
        seenTexts.set(normText, qId);
      }

      console.log(`  [Q${pos}] ID: ${qId} | Text: "${rawText.substring(0, 40)}..."${dupId ? ' [DUPLICATE ID]' : ''}${dupText ? ' [DUPLICATE CONTENT]' : ''}`);
    });
  }

  await mongoose.disconnect();
}

run().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
