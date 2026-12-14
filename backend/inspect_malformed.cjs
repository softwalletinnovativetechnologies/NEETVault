const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function inspectMalformed() {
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

  activePublished.forEach((q, idx) => {
    const opts = q.options || [];
    const ans = q.correctAnswer;
    const has4Opts = Array.isArray(opts) && opts.length === 4 && opts.every(o => o && typeof o.text === 'string' && o.text.trim().length > 0);
    const hasValidAns = ['A', 'B', 'C', 'D'].includes(ans);

    if (!has4Opts || !hasValidAns) {
      console.log(`[Malformed #${idx+1}] ID: ${q._id}, Source: ${q.source}, Year: ${q.examYear || q.year}`);
      console.log(`  Text: ${q.questionText}`);
      console.log(`  Options:`, JSON.stringify(opts));
      console.log(`  Answer: ${ans}`);
    }
  });

  await mongoose.disconnect();
}

inspectMalformed().catch(console.error);
