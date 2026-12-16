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
    isActive: true,
    isPublished: true
  }).toArray();

  console.log('Active published Polity count:', records.length);
  records.forEach((q, i) => {
    console.log(`[${i+1}] id: ${q._id}, year: ${q.examYear}, num: ${q.questionNumber}, source: ${q.source}, text: ${q.questionText?.substring(0, 50)}...`);
  });

  process.exit(0);
}
run();
