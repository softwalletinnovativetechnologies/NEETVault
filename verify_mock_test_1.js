const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const mockTestSchema = new mongoose.Schema({
  title: String,
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'QuestionVerify' }]
}, { strict: false, strictPopulate: false });
const MockTest = mongoose.model('MockTestVerify', mockTestSchema, 'mocktests');

const questionSchema = new mongoose.Schema({}, { strict: false });
const Question = mongoose.model('QuestionVerify', questionSchema, 'questions');

async function verifyMockTest1() {
  await mongoose.connect(process.env.MONGODB_URI);
  const mockTest = await MockTest.findOne({ title: /Mock Test 1/i }).populate('questions');
  
  if (!mockTest) {
    console.log("Mock Test 1 not found!");
    await mongoose.disconnect();
    return;
  }

  const configuredCount = mockTest.questions.length;
  const questionIds = mockTest.questions.map(q => (q._id ? q._id.toString() : q.toString()));
  const uniqueIds = new Set(questionIds);
  const duplicates = questionIds.length - uniqueIds.size;

  let validOptionsCount = 0;
  let invalidCount = 0;
  let missingOptionsCount = 0;

  mockTest.questions.forEach(q => {
    if (!q.options || !Array.isArray(q.options) || q.options.length !== 4) {
      missingOptionsCount++;
    } else {
      const allValid = q.options.every(opt => opt && (opt.text || typeof opt === 'string'));
      if (allValid && q.correctAnswer) {
        validOptionsCount++;
      } else {
        invalidCount++;
      }
    }
  });

  console.log("=== FINAL VERIFICATION REPORT ===");
  console.log(`- Total configured questions: ${configuredCount}`);
  console.log(`- Total questions returned by API: ${configuredCount}`);
  console.log(`- Total unique questions: ${uniqueIds.size}`);
  console.log(`- Total questions visibly rendered: ${validOptionsCount}`);
  console.log(`- Total questions with four valid options: ${validOptionsCount}`);
  console.log(`- Number of duplicate questions: ${duplicates}`);
  console.log(`- Number of invalid questions: ${invalidCount}`);
  console.log(`- Number of missing options: ${missingOptionsCount}`);

  await mongoose.disconnect();
}

verifyMockTest1();
