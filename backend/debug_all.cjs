const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function debugAll() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');
  const neetUgExam = await db.collection('exams').findOne({ code: 'NEET_UG' });

  const filter = {
    questionType: 'PYQ',
    subject: 'Physics',
    isPublished: true,
    isActive: true,
    exam: neetUgExam._id,
    examCode: 'NEET_UG',
    $and: [
      { questionText: { $exists: true, $nin: ['', null] } },
      { questionText: { $not: /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario|Mock Question/i } },
      { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
      { questionText: { $regex: /^.{5,}$/ } },
      { source: { $not: /JEE Advanced|JEE Main|UPSC/i } }
    ]
  };

  const count = await col.countDocuments(filter);
  console.log('Count with full controller filter:', count);

  await mongoose.disconnect();
}

debugAll().catch(console.error);
