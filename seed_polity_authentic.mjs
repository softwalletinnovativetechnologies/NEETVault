import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const upscExam = await db.collection('exams').findOne({ code: 'UPSC_CSE' });
  const examId = upscExam ? upscExam._id : new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  // Let's check how many non-placeholder Polity questions exist or if we can populate 30 distinct authentic Polity questions across years 2020-2024.
  // Wait, let's inspect all Polity records in questions collection again to see what unique texts exist across all records (including inactive ones).
  const allPolity = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }).toArray();

  console.log('Total Polity records:', allPolity.length);
  const textMap = {};
  allPolity.forEach(q => {
    const t = (q.questionText || '').trim();
    if (!textMap[t]) textMap[t] = [];
    textMap[t].push(q);
  });

  console.log('Unique text groups:', Object.keys(textMap).length);
  Object.entries(textMap).forEach(([txt, list], i) => {
    console.log(`[${i+1}] count: ${list.length}, text: ${txt.substring(0, 60)}...`);
    list.forEach(q => {
      console.log(`    id: ${q._id}, year: ${q.examYear}, num: ${q.questionNumber}, active: ${q.isActive}, source: ${q.source}`);
    });
  });

  process.exit(0);
}
run();
