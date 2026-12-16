import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const docs = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'Polity', questionType: 'PYQ' }).toArray();
  const byText = {};
  docs.forEach(d => {
    const t = (d.questionText || '').trim();
    if (!byText[t]) {
      byText[t] = [];
    }
    byText[t].push(d);
  });
  console.log('Distinct question texts in Polity PYQs:', Object.keys(byText).length);
  Object.entries(byText).forEach(([txt, arr], idx) => {
    console.log(`[${idx+1}] count=${arr.length} | year=${arr[0].year} | text=${txt.substring(0, 60)}...`);
  });
  process.exit(0);
}
run();
