const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const jeeMainTotal = await questions.countDocuments({ examCode: 'JEE_MAIN', questionType: 'PYQ' });
  console.log('Total JEE_MAIN PYQ in DB:', jeeMainTotal);
  const jeeMainActive = await questions.countDocuments({ examCode: 'JEE_MAIN', questionType: 'PYQ', isActive: true, isPublished: true });
  console.log('Active Published JEE_MAIN PYQ in DB:', jeeMainActive);

  const bySubject = await questions.aggregate([
    { $match: { examCode: 'JEE_MAIN', questionType: 'PYQ', isActive: true, isPublished: true } },
    { $group: { _id: '$subject', count: { $sum: 1 } } }
  ]).toArray();
  console.log('JEE_MAIN active published by subject:', bySubject);

  await mongoose.disconnect();
}
check().catch(console.error);
