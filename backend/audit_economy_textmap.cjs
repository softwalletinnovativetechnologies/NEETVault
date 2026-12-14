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

  console.log('Distinct normalized texts count:', Object.keys(textMap).length);
  for (const [t, arr] of Object.entries(textMap)) {
    console.log(`\n- Count: ${arr.length} | Text snippet: ${t.substring(0, 60)}...`);
    arr.forEach(q => {
      console.log(`    ID: ${q._id} | exam: ${q.exam} | year: ${q.year} | qNo: ${q.questionNumber || q.qNo} | isActive: ${q.isActive}`);
    });
  }
  process.exit(0);
}
run();
