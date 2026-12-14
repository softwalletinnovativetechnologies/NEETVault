const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function inspectYears() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const physicsPyqs = await col.find({
    subject: 'Physics',
    questionType: 'PYQ',
    examCode: 'NEET_UG'
  }).toArray();

  const byYearMap = {};
  physicsPyqs.forEach(q => {
    const y = q.year || q.examYear || 'NONE';
    byYearMap[y] = (byYearMap[y] || 0) + 1;
  });

  console.log('Physics PYQs by year:', byYearMap);

  // Let's check a few records with year 2013-2019 vs 2020-2026
  const sample2013 = physicsPyqs.find(q => (q.year || q.examYear) === 2013);
  if (sample2013) {
    console.log('Sample 2013:', { id: sample2013._id, source: sample2013.source, text: sample2013.questionText.slice(0, 80) });
  }

  const sample2020 = physicsPyqs.find(q => (q.year || q.examYear) === 2020);
  if (sample2020) {
    console.log('Sample 2020:', { id: sample2020._id, source: sample2020.source, text: sample2020.questionText.slice(0, 80) });
  }

  await mongoose.disconnect();
}

inspectYears().catch(console.log);
