const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function verifyRepair() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');
  const neetUgExam = await db.collection('exams').findOne({ code: 'NEET_UG' });

  const published = await col.countDocuments({
    questionType: 'PYQ',
    subject: 'Physics',
    isPublished: true,
    isActive: true,
    exam: neetUgExam._id,
    examCode: 'NEET_UG'
  });

  console.log('Published & Active Physics PYQs (API eligible):', published);

  const sample = await col.findOne({
    questionType: 'PYQ',
    subject: 'Physics',
    isPublished: true,
    isActive: true,
    exam: neetUgExam._id,
    examCode: 'NEET_UG'
  });

  console.log('Sample published record:', {
    id: sample._id,
    text: sample.questionText,
    answer: sample.correctAnswer,
    options: sample.options.map(o => `${o.label})${o.text}`)
  });

  await mongoose.disconnect();
}

verifyRepair().catch(console.error);
