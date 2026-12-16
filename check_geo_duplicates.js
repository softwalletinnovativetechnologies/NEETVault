import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const docs = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'Geography', questionType: 'PYQ', isActive: true }).toArray();
  const map = {};
  docs.forEach(q => {
    const txt = (q.questionText || '').trim();
    if (!map[txt]) map[txt] = [];
    map[txt].push(q);
  });
  console.log('Total active Geography records:', docs.length);
  console.log('Unique active Geography texts:', Object.keys(map).length);
  for (const [txt, arr] of Object.entries(map)) {
    if (arr.length > 1) {
      console.log(`Duplicate text (${arr.length} times): ${txt.substring(0, 40)}...`);
      arr.forEach(q => console.log(`   ID: ${q._id} | year: ${q.examYear} | qNum: ${q.questionNumber}`));
    }
  }
  process.exit(0);
}
run();
