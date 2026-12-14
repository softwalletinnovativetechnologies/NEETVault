const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const eco = await questions.find({ examCode: 'NEET_UG', subject: 'Economy', questionType: 'PYQ' }).toArray();
  console.log('NEET Economy records:', eco.map(q => ({ id: q._id, text: q.questionText, examCode: q.examCode, subject: q.subject })));

  await mongoose.disconnect();
}
check().catch(console.error);
