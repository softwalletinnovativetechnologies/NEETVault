const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function debugDetails() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');
  const neetUgExam = await db.collection('exams').findOne({ code: 'NEET_UG' });
  
  const q = await col.findOne({
    questionType: 'PYQ',
    subject: 'Physics',
    isPublished: true,
    isActive: true,
    exam: neetUgExam._id,
    examCode: 'NEET_UG'
  });

  console.log('Sample record:', {
    text: q.questionText,
    source: q.source,
    exam: q.exam,
    examCode: q.examCode
  });

  const match1 = await col.countDocuments({ questionType: 'PYQ', subject: 'Physics', isPublished: true, isActive: true, exam: neetUgExam._id, examCode: 'NEET_UG', 'questionText': { $not: /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario|Mock Question/i } });
  console.log('Match after text regex not:', match1);

  const match2 = await col.countDocuments({ questionType: 'PYQ', subject: 'Physics', isPublished: true, isActive: true, exam: neetUgExam._id, examCode: 'NEET_UG', 'source': { $not: /JEE Advanced|JEE Main|UPSC/i } });
  console.log('Match after source regex not:', match2);

  await mongoose.disconnect();
}

debugDetails().catch(console.error);
