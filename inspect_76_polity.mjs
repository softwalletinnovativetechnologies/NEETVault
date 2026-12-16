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
  const map = {};
  records.forEach(q => {
    const t = (q.questionText || '').trim();
    if (!map[t]) map[t] = [];
    map[t].push(q);
  });

  console.log('Distinct question text groups:', Object.keys(map).length);
  Object.entries(map).forEach(([txt, list], i) => {
    console.log(`[Group ${i+1}] count: ${list.length}, text: ${txt.substring(0, 50)}...`);
    list.forEach(q => {
      console.log(`   - id: ${q._id}, year: ${q.examYear}, num: ${q.questionNumber}, source: ${q.source}`);
    });
  });

  process.exit(0);
}
run();
