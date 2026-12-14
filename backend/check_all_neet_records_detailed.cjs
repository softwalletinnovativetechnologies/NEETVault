const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const allNeet = await questions.find({ examCode: 'NEET_UG', questionType: 'PYQ', isActive: true, isPublished: true }).toArray();
  console.log('Total active published NEET_UG PYQs in DB:', allNeet.length);

  const bySubject = {};
  allNeet.forEach(q => {
    bySubject[q.subject] = (bySubject[q.subject] || 0) + 1;
  });
  console.log('Breakdown by subject:', bySubject);

  await mongoose.disconnect();
}
check().catch(console.error);
