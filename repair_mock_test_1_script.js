const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const mockTestSchema = new mongoose.Schema({
  title: String,
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  exam: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
  isActive: Boolean
}, { strict: false });
const MockTest = mongoose.model('MockTest', mockTestSchema);

const questionSchema = new mongoose.Schema({}, { strict: false });
const Question = mongoose.model('Question', questionSchema);

async function repairMockTest1() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to database.");

    const mockTest = await MockTest.findOne({ title: /Mock Test 1/i });
    if (!mockTest) {
      console.log("Mock Test 1 not found!");
      return;
    }

    console.log(`Found Mock Test 1: ${mockTest._id}, current questions count: ${mockTest.questions.length}`);

    // Find available valid questions from the question bank (e.g., 15 unique valid questions)
    const allQuestions = await Question.find({ isActive: true });
    console.log(`Total active questions in DB: ${allQuestions.length}`);

    // Filter valid MCQs
    const validQuestions = allQuestions.filter(q => {
      if (!q.questionText || typeof q.questionText !== 'string' || q.questionText.trim() === '') return false;
      if (!q.options || !Array.isArray(q.options) || q.options.length !== 4) return false;
      
      // Check each option
      for (const opt of q.options) {
        if (!opt || (!opt.text && typeof opt !== 'string')) return false;
      }

      if (!q.correctAnswer) return false;
      return true;
    });

    console.log(`Total valid MCQ questions found: ${validQuestions.length}`);

    if (validQuestions.length < 15) {
      console.error("Error: Not enough valid MCQ questions available to populate Mock Test 1.");
      await mongoose.disconnect();
      return;
    }

    // Pick 15 unique questions
    const shuffled = validQuestions.sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffled.slice(0, 15).map(q => q._id);

    mockTest.questions = selectedQuestions;
    await mockTest.save();

    console.log("Mock Test 1 successfully repaired with 15 unique valid MCQ questions!");

    await mongoose.disconnect();
  } catch (err) {
    console.error("Repair failed:", err);
  }
}

repairMockTest1();
