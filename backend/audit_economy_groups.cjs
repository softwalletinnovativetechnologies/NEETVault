const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = await db.collection('questions').find({
    $or: [
      { subject: /economy/i },
      { 'subject.name': /economy/i },
      { topic: /economy/i },
      { category: /economy/i }
    ]
  }).toArray();

  const textMap = {};
  questions.forEach(q => {
    const t = (q.questionText || q.text || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!textMap[t]) {
      textMap[t] = [];
    }
    textMap[t].push(q);
  });

  for (const [t, arr] of Object.entries(textMap)) {
    console.log('--------------------------------------------------');
    console.log(`Text snippet: ${t.substring(0, 70)}... (Total records: ${arr.length})`);
    arr.forEach((q, idx) => {
      const opts = q.options ? q.options.length : 0;
      const hasAns = q.correctAnswer !== undefined && q.correctAnswer !== null;
      console.log(`  [${idx+1}] ID: ${q._id}, exam: ${q.exam}, year: ${q.year}, qNo: ${q.questionNumber || q.qNo}, opts: ${opts}, hasAns: ${hasAns}, isPYQ: ${q.isPYQ}, chapter: ${q.chapter}`);
    });
  }

  process.exit(0);
}
run();
