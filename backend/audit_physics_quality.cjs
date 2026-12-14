const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function auditPhysicsQuality() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');
  const neetUgExam = await db.collection('exams').findOne({ code: 'NEET_UG' });

  const activePublished = await col.find({
    questionType: 'PYQ',
    subject: 'Physics',
    isPublished: true,
    isActive: true,
    exam: neetUgExam._id,
    examCode: 'NEET_UG'
  }).toArray();

  console.log(`Total active & published Physics PYQs: ${activePublished.length}`);

  let valid = 0;
  let placeholders = 0;
  let malformedOptions = 0;
  let unverified = 0;

  activePublished.forEach((q, idx) => {
    const text = (q.questionText || '').trim();
    const opts = q.options || [];
    const ans = q.correctAnswer;
    const yr = q.year || q.examYear;

    const has4Opts = Array.isArray(opts) && opts.length === 4 && opts.every(o => o && typeof o.text === 'string' && o.text.trim().length > 0);
    const hasValidAns = ['A', 'B', 'C', 'D'].includes(ans);
    const isPlaceholder = text.includes('placeholder') || text.length < 10 || /Option [A-D] for/i.test(text);

    if (isPlaceholder) {
      placeholders++;
    } else if (!has4Opts || !hasValidAns) {
      malformedOptions++;
    } else {
      valid++;
    }
  });

  console.log({
    total: activePublished.length,
    valid,
    placeholders,
    malformedOptions
  });

  await mongoose.disconnect();
}

auditPhysicsQuality().catch(console.error);
