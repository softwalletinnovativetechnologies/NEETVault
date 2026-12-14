const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function verifyFinalPhysics() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');
  const neetUgExam = await db.collection('exams').findOne({ code: 'NEET_UG' });

  const published = await col.find({
    questionType: 'PYQ',
    subject: 'Physics',
    isPublished: true,
    isActive: true,
    exam: neetUgExam._id,
    examCode: 'NEET_UG'
  }).toArray();

  console.log(`Total Published & Active NEET UG Physics PYQs: ${published.length}`);

  let byYear = {};
  let bySource = {};

  published.forEach(q => {
    const yr = q.examYear || q.year || 'UNKNOWN';
    byYear[yr] = (byYear[yr] || 0) + 1;
    const src = q.source || 'UNKNOWN';
    bySource[src] = (bySource[src] || 0) + 1;
  });

  console.log('By Year:', byYear);
  console.log('By Source:', bySource);

  // Sample check
  console.log('\nSample published questions:');
  published.slice(0, 3).forEach((q, i) => {
    console.log(`[${i+1}] ID: ${q._id} | Year: ${q.examYear} | Source: ${q.source} | Chapter: ${q.chapter}`);
    console.log(`    Text: ${q.questionText}`);
    console.log(`    Options: ${q.options.map(o => `${o.label})${o.text}`).join(' | ')}`);
    console.log(`    Answer: ${q.correctAnswer}`);
  });

  await mongoose.disconnect();
}

verifyFinalPhysics().catch(console.error);
