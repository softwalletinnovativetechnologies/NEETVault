const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function verifyDetailedRepair() {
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

  let placeholders = 0;
  let jeeContaminated = 0;
  let validOpts = 0;
  let validAns = 0;

  published.forEach(q => {
    const text = q.questionText || '';
    const source = q.source || '';
    if (/Mock Question|placeholder|dummy/i.test(text)) placeholders++;
    if (/JEE Advanced|JEE Main/i.test(source) || /JEE/i.test(text)) jeeContaminated++;
    if (Array.isArray(q.options) && q.options.length === 4) validOpts++;
    if (['A', 'B', 'C', 'D'].includes(q.correctAnswer)) validAns++;
  });

  console.log({
    totalPublished: published.length,
    placeholders,
    jeeContaminated,
    validOpts,
    validAns
  });

  await mongoose.disconnect();
}

verifyDetailedRepair().catch(console.error);
