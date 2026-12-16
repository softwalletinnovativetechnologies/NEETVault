import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const records = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ'
  }).toArray();

  console.log('Total Polity records in DB:', records.length);
  records.forEach((q, i) => {
    console.log(`[${i+1}] id: ${q._id}, year: ${q.examYear}, num: ${q.questionNumber}, active: ${q.isActive}, text: ${q.questionText?.substring(0, 50)}...`);
  });

  process.exit(0);
}
run();
