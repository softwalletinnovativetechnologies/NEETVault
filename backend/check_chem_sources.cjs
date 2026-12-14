const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const sources = await questions.aggregate([
    { $match: { examCode: 'NEET_UG', subject: 'Chemistry', questionType: 'PYQ' } },
    { $group: { _id: '$source', count: { $sum: 1 } } }
  ]).toArray();
  console.log('NEET_UG Chemistry PYQ by source:', sources);

  await mongoose.disconnect();
}
check().catch(console.error);
