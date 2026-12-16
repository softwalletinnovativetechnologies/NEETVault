import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const records = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'History',
    questionType: 'PYQ'
  }).toArray();

  const sources = {};
  records.forEach(q => {
    const src = q.source || 'No source';
    if (!sources[src]) sources[src] = 0;
    sources[src]++;
  });

  console.log('History sources:', sources);
  process.exit(0);
}
run();
