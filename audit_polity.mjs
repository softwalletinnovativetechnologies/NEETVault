import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const polityRecords = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }).toArray();

  console.log('Total Polity records:', polityRecords.length);

  const map = {};
  polityRecords.forEach(q => {
    const key = (q.questionText || '').trim();
    if (!map[key]) {
      map[key] = [];
    }
    map[key].push(q);
  });

  console.log('=== DUPLICATE ANALYSIS ===');
  let duplicateCount = 0;
  let mainsCount = 0;

  Object.entries(map).forEach(([text, list], i) => {
    if (list.length > 1) {
      duplicateCount += (list.length - 1);
      console.log(`[${i+1}] Duplicated (${list.length} times): ${text.substring(0, 60)}...`);
      list.forEach(q => {
        console.log(`   - id: ${q._id}, year: ${q.examYear}, num: ${q.questionNumber}, paper: ${q.paperCode}, active: ${q.isActive}`);
      });
    }
  });

  polityRecords.forEach(q => {
    if (q.paperCode && q.paperCode.includes('MAINS')) {
      mainsCount++;
      console.log(`[MAINS] id: ${q._id}, paper: ${q.paperCode}, text: ${q.questionText?.substring(0, 60)}`);
    }
  });

  console.log('Total confirmed duplicate instances:', duplicateCount);
  console.log('Total Mains invalid records:', mainsCount);
  process.exit(0);
}

run();
