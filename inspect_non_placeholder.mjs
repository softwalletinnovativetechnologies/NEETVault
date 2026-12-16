import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const polityAll = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'Polity' }).toArray();
  const nonPlaceholder = polityAll.filter(r => !/^UPSC CSE \d{4} Polity Question #\d+$/.test((r.questionText || '').trim()));
  console.log('Non-placeholder Polity records:', nonPlaceholder.length);
  nonPlaceholder.forEach((r, i) => {
    console.log(`[${i}] ID: ${r._id}, year: ${r.year}, examYear: ${r.examYear}, qNo: ${r.questionNumber}, type: ${r.questionType}, active: ${r.isActive}, pub: ${r.isPublished}, text: ${r.questionText?.substring(0, 60)}...`);
  });
  process.exit(0);
}
run();
