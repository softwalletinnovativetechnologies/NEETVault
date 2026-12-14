const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function refinePhysicsQuarantine() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');
  const neetUgExam = await db.collection('exams').findOne({ code: 'NEET_UG' });

  const allPhys = await col.find({ subject: 'Physics', questionType: 'PYQ', examCode: 'NEET_UG' }).toArray();

  let newlyQuarantined = 0;

  for (const q of allPhys) {
    if (!q.isPublished) continue; // already quarantined

    const text = (q.questionText || '').trim();
    const source = (q.source || '').trim();

    const isJeeContamination = /JEE Advanced|JEE Main/i.test(source) || /JEE/i.test(text);
    const isPlaceholderText = text.includes('Question #') || text.length < 15 || /Option [A-D] for/i.test(text);

    if (isJeeContamination || isPlaceholderText) {
      await col.updateOne({ _id: q._id }, { $set: { isPublished: false, isActive: false, qualityStatus: 'QUARANTINED' } });
      newlyQuarantined++;
    }
  }

  console.log(`Newly quarantined JEE contaminated or placeholder Physics PYQs: ${newlyQuarantined}`);

  const finalPublished = await col.countDocuments({
    questionType: 'PYQ',
    subject: 'Physics',
    isPublished: true,
    isActive: true,
    exam: neetUgExam._id,
    examCode: 'NEET_UG'
  });

  console.log(`Final published & active genuine NEET UG Physics PYQs: ${finalPublished}`);

  await mongoose.disconnect();
}

refinePhysicsQuarantine().catch(console.error);
