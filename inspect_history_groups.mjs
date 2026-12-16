import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const docs = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'History' }).toArray();
  console.log('Total History docs:', docs.length);
  const byText = {};
  docs.forEach(d => {
    const t = (d.questionText || '').trim();
    if (!byText[t]) {
      byText[t] = [];
    }
    byText[t].push(d);
  });
  console.log('Unique History question texts:', Object.keys(byText).length);
  Object.entries(byText).forEach(([txt, arr], idx) => {
    console.log(`History Group ${idx+1}: count=${arr.length} | active=${arr.filter(x => x.isActive).length} | text=${txt.substring(0, 40)}...`);
  });
  process.exit(0);
}
run();
