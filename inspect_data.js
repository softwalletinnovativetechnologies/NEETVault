const mongoose = require('mongoose');
require('dotenv').config();

async function inspect() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(uri);

  const MockTest = mongoose.model('MockTest', new mongoose.Schema({}, { strict: false }), 'mocktests');
  const Attempt = mongoose.model('Attempt', new mongoose.Schema({}, { strict: false }), 'testattempts');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }), 'questions');

  const mockTest = await MockTest.findById('6b13d94a4a508c093bf7374b');
  const attempt = await Attempt.findById('6b13e718cb95c4e676cc27e3');
  const totalQuestions = await Question.countDocuments();

  console.log('--- MockTest ---');
  console.log('Configured question count:', mockTest?.totalQuestions);
  console.log('Linked question IDs count:', mockTest?.questions?.length);

  console.log('\n--- Attempt ---');
  console.log('Saved question IDs count:', attempt?.questions?.length);

  console.log('\n--- Database ---');
  console.log('Total valid questions:', totalQuestions);

  await mongoose.disconnect();
}

inspect().catch(console.error);
