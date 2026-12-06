import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './.env' });
import Question from './src/models/Question.model.js';

async function run() {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const questions = await Question.find({ examCode: 'UPSC_CSE' });
  console.log('UPSC Questions count:', questions.length);
  questions.forEach((q, i) => {
    console.log('[' + (i+1) + '] Subject: ' + q.subject + ' | Type: ' + q.questionType + ' | Text: ' + q.questionText.substring(0, 30));
  });
  process.exit(0);
}
run();
