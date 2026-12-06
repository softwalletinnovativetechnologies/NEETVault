const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

// Mock Test Model
const mockTestSchema = new mongoose.Schema({
  title: String,
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  exam: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
  isActive: Boolean
});
const MockTest = mongoose.model('MockTest', mockTestSchema);

// Question Model
const questionSchema = new mongoose.Schema({
  questionText: String,
  options: [String],
  correctAnswer: mongoose.Schema.Types.Mixed,
  exam: mongoose.Schema.Types.ObjectId,
  isActive: Boolean
});
const Question = mongoose.model('Question', questionSchema);

async function auditMockTest1() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to database.");

    const mockTest = await MockTest.findOne({ title: /Mock Test 1/i }).populate('questions');
    
    if (!mockTest) {
      console.log("Mock Test 1 not found.");
      return;
    }

    console.log(`Mock Test 1: ${mockTest.title}`);
    console.log(`Total questions configured: ${mockTest.questions.length}`);

    const questionIds = mockTest.questions.map(q => q._id.toString());
    const uniqueIds = new Set(questionIds);
    
    console.log(`Total unique questions: ${uniqueIds.size}`);
    console.log(`Duplicates found: ${questionIds.length - uniqueIds.size}`);

    let invalidQuestions = 0;
    let missingOptions = 0;

    mockTest.questions.forEach((q, index) => {
      if (!q.options || q.options.length !== 4) {
        missingOptions++;
        console.log(`Question ${index + 1} (${q._id}) has ${q.options ? q.options.length : 0} options.`);
      }
      // Basic check for descriptive questions (e.g., empty options or very long text)
      if (!q.options || q.options.length === 0) {
        invalidQuestions++;
      }
    });

    console.log(`Invalid questions (no options): ${invalidQuestions}`);
    console.log(`Questions with missing options: ${missingOptions}`);

    await mongoose.disconnect();
  } catch (error) {
    console.error("Audit failed:", error);
  }
}

auditMockTest1();
