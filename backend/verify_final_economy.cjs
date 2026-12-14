const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const questions = await db.collection('questions').find({
    $or: [
      { subject: /economy/i },
      { 'subject.name': /economy/i },
      { topic: /economy/i },
      { category: /economy/i }
    ],
    isActive: true,
    isPublished: true
  }).toArray();

  console.log('Final Active Unique Economy PYQs count:', questions.length);
  questions.forEach((q, idx) => {
    console.log(`[${idx+1}] ID: ${q._id} | Chapter: ${q.chapter} | ExamCode: ${q.examCode} | Year: ${q.examYear} | Text: ${(q.questionText || q.text || '').substring(0, 50)}...`);
  });

  process.exit(0);
}
run();
