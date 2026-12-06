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
  options: [mongoose.Schema.Types.Mixed],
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

function isValidMCQ(q) {
  if (!q) return false;
  const text = q.questionText || q.text;
  if (!text || typeof text !== "string" || text.trim() === "") return false;
  
  if (q.type === "descriptive" || q.type === "subjective" || q.isDescriptive === true || q.isMains === true) {
    return false;
  }

  const rawOptions = q.options;
  if (!rawOptions || !Array.isArray(rawOptions) || rawOptions.length !== 4) return false;

  const expectedLabels = ["A", "B", "C", "D"];
  const normalizedOptions = [];

  for (let i = 0; i < rawOptions.length; i++) {
    const opt = rawOptions[i];
    let optText = "";
    if (typeof opt === "string") {
      optText = opt;
    } else if (opt && typeof opt === "object") {
      optText = opt.text || opt.optionText || "";
    }
    if (!optText || typeof optText !== "string" || optText.trim() === "") return false;
    normalizedOptions.push(optText.trim());
  }

  const uniqueTexts = new Set(normalizedOptions);
  if (uniqueTexts.size !== 4) return false;

  const correctAnswer = q.correctAnswer;
  if (correctAnswer === undefined || correctAnswer === null || correctAnswer === "") return false;

  if (Array.isArray(correctAnswer)) {
    if (correctAnswer.length === 0) return false;
    for (const ans of correctAnswer) {
      if (!expectedLabels.includes(String(ans).trim().toUpperCase())) return false;
    }
  } else {
    const ansStr = String(correctAnswer).trim().toUpperCase();
    if (!expectedLabels.includes(ansStr)) return false;
  }

  return true;
}

async function run() {
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB successfully.");

  const mockTests = await MockTest.find({}).populate("questions");
  console.log(`Found ${mockTests.length} mock tests.`);

  for (const test of mockTests) {
    console.log(`\n--------------------------------------------------`);
    console.log(`Processing Test: "${test.title}" | ID: ${test._id}`);
    
    const originalQuestions = test.questions || [];
    console.log(`Original questions count: ${originalQuestions.length}`);

    const uniqueIds = new Set();
    const uniqueTexts = new Set();
    const validUniqueList = [];

    // 1. Keep valid unique ones
    for (const q of originalQuestions) {
      if (!q) continue;
      if (!isValidMCQ(q)) continue;

      const qId = q._id.toString();
      const normText = normalizeText(q.questionText);

      if (!uniqueIds.has(qId) && !uniqueTexts.has(normText)) {
        uniqueIds.add(qId);
        uniqueTexts.add(normText);
        validUniqueList.push(q._id);
      }
    }

    console.log(`Valid unique questions from existing list: ${validUniqueList.length}`);

    // 2. If less than 15, fetch from question bank
    if (validUniqueList.length < 15) {
      console.log(`Need more to reach 15. Fetching from Question bank...`);
      const query = { isActive: true };
      if (test.exam) query.exam = test.exam;

      const allDbQ = await Question.find(query);
      for (const q of allDbQ) {
        if (validUniqueList.length >= 15) break;
        if (!isValidMCQ(q)) continue;

        const qId = q._id.toString();
        const normText = normalizeText(q.questionText);

        if (!uniqueIds.has(qId) && !uniqueTexts.has(normText)) {
          uniqueIds.add(qId);
          uniqueTexts.add(normText);
          validUniqueList.push(q._id);
        }
      }
    }

    test.questions = validUniqueList.slice(0, 15);
    await test.save();
    console.log(`Successfully updated "${test.title}" with ${test.questions.length} unique questions.`);
  }

  await mongoose.disconnect();
  console.log("\nRepair complete!");
}

run().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
