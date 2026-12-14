const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const exams = await questions.distinct('examCode');
  for (const examCode of exams) {
    const total = await questions.countDocuments({ examCode, questionType: 'PYQ' });
    const active = await questions.countDocuments({ examCode, questionType: 'PYQ', isActive: true, isPublished: true });
    console.log(`ExamCode: ${examCode} | Total PYQ: ${total} | Active Published PYQ: ${active}`);
  }
  await mongoose.disconnect();
}
check().catch(console.error);
