const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function debugContamination() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');
  const neetUgExam = await db.collection('exams').findOne({ code: 'NEET_UG' });
  
  const records = await col.find({
    questionType: 'PYQ',
    subject: 'Physics',
    isPublished: true,
    isActive: true,
    exam: neetUgExam._id,
    examCode: 'NEET_UG'
  }).toArray();

  console.log('Total active/published physics PYQs:', records.length);
  
  for (const q of records) {
    const text = q.questionText || '';
    const source = q.source || '';
    if (/JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario|Mock Question/i.test(text)) {
      console.log('Failed rule 1 (text regex):', text.slice(0, 50));
    }
    if (/^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i.test(text)) {
      console.log('Failed rule 2 (synth text):', text);
    }
    if (text.length < 5) {
      console.log('Failed rule 3 (length < 5):', text);
    }
    if (/JEE Advanced|JEE Main|UPSC/i.test(source)) {
      console.log('Failed rule 4 (source):', source);
    }
  }

  await mongoose.disconnect();
}

debugContamination().catch(console.error);
