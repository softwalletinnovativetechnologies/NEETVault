import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const historyDocs = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'History' }).toArray();
  const byText = {};
  historyDocs.forEach(h => {
    const t = (h.questionText || '').trim();
    if (!byText[t]) {
      byText[t] = [];
    }
    byText[t].push(h);
  });
  console.log('History unique text groups:', Object.keys(byText).length);
  Object.entries(byText).forEach(([txt, arr], idx) => {
    console.log(`Group ${idx+1}: count=${arr.length} | text=${txt.substring(0, 40)}...`);
  });
  process.exit(0);
}
run();
