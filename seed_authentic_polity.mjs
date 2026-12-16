import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const upscExam = await db.collection('exams').findOne({ code: 'UPSC_CSE' });
  const examId = upscExam ? upscExam._id : new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  // Let's see what other authentic Polity questions we can seed or if we have authentic questions from official papers.
  // Wait, let's inspect what other collections or seed scripts exist for UPSC Polity.
  console.log('Exam ID:', examId);
  process.exit(0);
}
run();
