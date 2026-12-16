import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const polityAll = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'Polity' }).toArray();
  
  const byText = {};
  polityAll.forEach(r => {
    const txt = (r.questionText || '').trim();
    if (!byText[txt]) {
      byText[txt] = [];
    }
    byText[txt].push(r);
  });

  console.log('Total unique texts:', Object.keys(byText).length);
  Object.entries(byText).forEach(([txt, arr], idx) => {
    console.log(`\n[Group ${idx+1}] count=${arr.length} | text="${txt.substring(0, 60)}..."`);
    arr.forEach(x => {
      console.log(`   - ID: ${x._id} | year: ${x.year} | qNo: ${x.questionNumber} | active: ${x.isActive} | pub: ${x.isPublished}`);
    });
  });

  process.exit(0);
}
run();
