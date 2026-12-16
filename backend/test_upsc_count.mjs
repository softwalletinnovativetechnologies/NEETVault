import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Question from './src/models/Question.model.js';
dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const allHistory = await Question.find({
    questionType: 'PYQ',
    isActive: true,
    isPublished: true,
    examCode: 'UPSC_CSE',
    subject: 'History'
  }).lean();

  for (const doc of allHistory) {
    console.log(doc._id, '| source:', doc.source);
  }
  process.exit(0);
}

run();




