import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const upscExam = await db.collection('exams').findOne({ code: 'UPSC_CSE' });
  const examId = upscExam ? upscExam._id : new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  // Let's check how many non-placeholder Polity questions are currently in DB
  const nonPlaceholder = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionText: { $not: /^UPSC CSE \d{4} Polity Question #\d+$/i, $ne: '' }
  }).toArray();

  console.log('Existing non-placeholder Polity records:', nonPlaceholder.length);
  nonPlaceholder.forEach((q, i) => {
    console.log(`[${i+1}] id: ${q._id}, year: ${q.examYear}, text: ${q.questionText?.substring(0, 50)}...`);
  });

  process.exit(0);
}
run();
