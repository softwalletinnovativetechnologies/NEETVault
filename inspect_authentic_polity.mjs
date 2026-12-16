import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const polityAll = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'Polity' }).toArray();
  const validAuthentic = polityAll.filter(r => {
    const txt = (r.questionText || '').trim();
    if (/^UPSC CSE \d{4} Polity Question #\d+$/.test(txt)) return false;
    if (r.paperCode && r.paperCode.includes('MAINS')) return false;
    if (txt.length < 30) return false;
    return true;
  });
  console.log('Authentic Polity count:', validAuthentic.length);
  validAuthentic.forEach((r, i) => {
    console.log(`[${i}] ID: ${r._id}, year: ${r.year}, examYear: ${r.examYear}, qNo: ${r.questionNumber}, text: ${r.questionText?.substring(0, 50)}...`);
  });
  process.exit(0);
}
run();
