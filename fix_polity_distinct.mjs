import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  // Let's inspect all Polity records that are NOT placeholders ("UPSC CSE YYYY Polity Question #N")
  const records = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ',
    questionText: { $not: /^UPSC CSE \d{4} Polity Question #\d+$/i },
    paperCode: { $not: /MAINS/i }
  }).toArray();

  console.log('Non-placeholder Polity records:', records.length);
  const textMap = {};
  records.forEach(q => {
    const t = (q.questionText || '').trim();
    if (!textMap[t]) textMap[t] = [];
    textMap[t].push(q);
  });

  console.log('Distinct authentic question texts:', Object.keys(textMap).length);
  Object.entries(textMap).forEach(([txt, list], i) => {
    console.log(`[Group ${i+1}] count: ${list.length}, text: ${txt.substring(0, 50)}...`);
    list.forEach(q => {
      console.log(`   - id: ${q._id}, year: ${q.examYear}, num: ${q.questionNumber}, source: ${q.source}`);
    });
  });

  process.exit(0);
}
run();
