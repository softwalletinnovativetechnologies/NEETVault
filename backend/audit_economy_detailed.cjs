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
    ]
  }).toArray();
  console.log('Total Economy question records:', questions.length);
  
  // Let's list all questions with their IDs, exam, year, questionNumber, and text snippet
  questions.forEach((q, idx) => {
    const text = (q.questionText || q.text || '').trim();
    console.log(`[${idx+1}] ID: ${q._id}, Exam: ${q.exam}, Year: ${q.year}, QNo: ${q.questionNumber || q.qNo}, Subj: ${q.subject || q.subject?.name}, Text: ${text.substring(0, 70)}...`);
  });

  process.exit(0);
}
run();
