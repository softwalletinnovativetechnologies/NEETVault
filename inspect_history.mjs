import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const history = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'History', isActive: true }).toArray();
  const byText = {};
  history.forEach(h => {
    const t = (h.questionText || '').trim();
    if (!byText[t]) {
      byText[t] = [];
    }
    byText[t].push(h._id);
  });
  console.log('History active unique texts:', Object.keys(byText).length);
  Object.entries(byText).forEach(([txt, ids], idx) => {
    console.log(`History Group ${idx+1}: count=${ids.length} | ${txt.substring(0, 50)}...`);
  });
  process.exit(0);
}
run();
