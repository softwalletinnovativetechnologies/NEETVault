import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const upscExam = await db.exams ? await db.exams.findOne({ code: 'UPSC_CSE' }) : await db.collection('exams').findOne({ code: 'UPSC_CSE' });
  const examId = upscExam ? upscExam._id : new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  // Let's check if there are any other seed files or if we can populate authentic Polity Prelims PYQs for 2020-2024 (similar to History and Environment).
  // Wait, let's check backend/seedUPSCQuestions.js or similar files in the workspace.
  process.exit(0);
}
run();
