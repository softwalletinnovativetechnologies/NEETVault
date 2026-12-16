import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const historyDocs = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'History' }).toArray();
  const authenticHistory = historyDocs.filter(h => !/^UPSC CSE \d{4} History Question #\d+$/.test(h.questionText || ''));
  console.log('History authentic count:', authenticHistory.length);
  authenticHistory.forEach((ah, i) => {
    console.log(`History auth [${i}] examYear=${ah.examYear} qNo=${ah.questionNumber} text=${ah.questionText.substring(0, 40)}...`);
  });
  process.exit(0);
}
run();
