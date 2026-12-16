const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: 'backend/.env' });

async function listUniqueHistory() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const historyDocs = await Question.find({ subject: 'History' }).lean();
  const uniqueMap = new Map();
  
  historyDocs.forEach(q => {
    const text = (q.questionText || q.text || '').trim().toLowerCase();
    const normText = text.replace(/[^a-z0-9]/g, '');
    if (!uniqueMap.has(normText)) {
      uniqueMap.set(normText, q);
    }
  });
  
  console.log('Unique normalized questions in History:', uniqueMap.size);
  let i = 1;
  for (const [norm, q] of uniqueMap.entries()) {
    console.log(`${i++}. ID: ${q._id} | Year: ${q.year || q.examYear} | Chapter: ${q.chapter} | Text: ${(q.questionText || q.text || '').substring(0, 70)}`);
  }
  
  await mongoose.disconnect();
}

listUniqueHistory().catch(console.error);
