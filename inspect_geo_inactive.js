import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const docs = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'Geography', questionType: 'PYQ', isActive: false }).toArray();
  const filtered = docs.filter(q => !q.questionText.includes('Geography Question'));
  console.log('Non-placeholder inactive count:', filtered.length);
  filtered.forEach((q, i) => {
    console.log(`[${i+1}] id: ${q._id}, year: ${q.examYear}, qNum: ${q.questionNumber}, text: ${q.questionText.substring(0, 60)}`);
  });
  process.exit(0);
}
run();
