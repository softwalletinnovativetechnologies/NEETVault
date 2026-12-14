const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(uri);
  console.log('Connected to DB:', mongoose.connection.name);
  
  const db = mongoose.connection.db;
  const questions = db.collection('questions');
  
  const total = await questions.countDocuments({});
  console.log('Total questions in DB:', total);
  
  const byExamCode = await questions.aggregate([
    { $group: { _id: { examCode: '$examCode', subject: '$subject' }, count: { $sum: 1 }, active: { $sum: { $cond: [{ $and: [{ $eq: ['$isActive', true] }, { $eq: ['$isPublished', true] }] }, 1, 0] } } } },
    { $sort: { '_id.examCode': 1, '_id.subject': 1 } }
  ]).toArray();
  
  console.log('\n--- BY EXAM CODE & SUBJECT ---');
  byExamCode.forEach(row => {
    console.log(`Exam: ${row._id.examCode || 'N/A'} | Subject: ${row._id.subject || 'N/A'} | Total: ${row.count} | Active/Published: ${row.active}`);
  });

  const jeeMainChem = await questions.find({ examCode: 'JEE_MAIN', subject: 'Chemistry' }).limit(15).toArray();
  console.log('\n--- Sample JEE Main Chemistry Questions ---');
  jeeMainChem.forEach((q, idx) => {
    console.log(`${idx+1}. ID: ${q._id} | Year: ${q.examYear} | Text: ${(q.questionText || '').substring(0, 80)}... | Options: ${q.options?.length} | isPYQ: ${q.isPYQ} | active: ${q.isActive}`);
  });

  await mongoose.disconnect();
}
run().catch(console.error);
