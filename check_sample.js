const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const questionSchema = new mongoose.Schema({}, { strict: false });
const Question = mongoose.model('QuestionSample', questionSchema, 'questions');

async function checkSample() {
  await mongoose.connect(process.env.MONGODB_URI);
  const q = await Question.findOne({});
  console.log("Sample question:", JSON.stringify(q, null, 2));
  await mongoose.disconnect();
}
checkSample();
