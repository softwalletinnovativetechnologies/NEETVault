const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const sources = await questions.aggregate([
    { $match: { examCode: 'NEET_UG', questionType: 'PYQ' } },
    { $group: { _id: '$source', count: { $sum: 1 } } }
  ]).toArray();
  console.log('NEET_UG PYQ by source:', sources);

  const sampleJeeAdvInNeet = await questions.findOne({ examCode: 'NEET_UG', questionText: /JEE Advanced/i });
  console.log('Sample NEET_UG record with JEE Advanced text:', sampleJeeAdvInNeet ? { id: sampleJeeAdvInNeet._id, text: sampleJeeAdvInNeet.questionText, source: sampleJeeAdvInNeet.source } : 'None');

  await mongoose.disconnect();
}
check().catch(console.error);
