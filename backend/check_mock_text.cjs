const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const count = await questions.countDocuments({ examCode: 'NEET_UG', subject: 'Chemistry', questionType: 'PYQ', questionText: /Mock Question/i });
  console.log('Count of mock questions in NEET Chemistry:', count);

  await mongoose.disconnect();
}
check().catch(console.error);
