import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const polityDocs = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'Polity' }).toArray();
  const byText = {};
  polityDocs.forEach(d => {
    const t = (d.questionText || '').trim();
    if (!byText[t]) {
      byText[t] = [];
    }
    byText[t].push(d);
  });
  console.log('Polity texts groups:', Object.keys(byText).length);
  Object.entries(byText).forEach(([txt, arr], idx) => {
    console.log(`Polity Group ${idx+1} count=${arr.length} | text=${txt.substring(0, 30)}...`);
    arr.forEach(item => {
      console.log(`  - id=${item._id} examYear=${item.examYear} qNo=${item.questionNumber} active=${item.isActive}`);
    });
  });
  process.exit(0);
}
run();
