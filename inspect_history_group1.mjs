import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const docs = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'History' }).toArray();
  const byGroup = {};
  docs.forEach(d => {
    const t = (d.questionText || '').trim();
    if (!byGroup[t]) {
      byGroup[t] = [];
    }
    byGroup[t].push(d);
  });
  const group1 = Object.values(byGroup).find(arr => arr.length > 1);
  if (group1) {
    console.log('Group 1 docs count:', group1.length);
    group1.forEach((g, i) => {
      console.log(`  [${i}] id=${g._id} examYear=${g.examYear} year=${g.year} qNo=${g.questionNumber} active=${g.isActive}`);
    });
  }
  process.exit(0);
}
run();
