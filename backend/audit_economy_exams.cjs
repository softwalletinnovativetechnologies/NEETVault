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

  for (const q of questions) {
    let examName = 'NONE';
    if (q.exam) {
      try {
        const examDoc = await db.collection('exams').findOne({ _id: new mongoose.Types.ObjectId(q.exam) });
        if (examDoc) examName = examDoc.name;
      } catch (e) {
        examName = 'INVALID_ID';
      }
    }
    const txt = (q.questionText || q.text || '').trim();
    console.log(`ID: ${q._id} | Exam: ${q.exam} (${examName}) | Year: ${q.year} | QNo: ${q.questionNumber || q.qNo} | Text: ${txt.substring(0, 45)}...`);
  }
  process.exit(0);
}
run();
