import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const records = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ',
    source: 'UPSC CSE Prelims 2024'
  }).toArray();

  console.log('2024 source count:', records.length);
  records.slice(0, 5).forEach((q, i) => {
    console.log(`[${i+1}] id: ${q._id}, num: ${q.questionNumber}, text: ${q.questionText}`);
  });

  const r2023 = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ',
    source: 'UPSC CSE Prelims 2023 - GS Paper I'
  }).toArray();
  console.log('2023 authentic count:', r2023.length);
  r2023.forEach((q, i) => {
    console.log(`[2023 authentic ${i+1}] id: ${q._id}, num: ${q.questionNumber}, text: ${q.questionText?.substring(0, 60)}...`);
  });

  process.exit(0);
}
run();
