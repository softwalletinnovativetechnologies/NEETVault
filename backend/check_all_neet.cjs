const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');
  
  for (const subject of ['Biology', 'Physics', 'Chemistry']) {
    const records = await questions.find({ examCode: 'NEET_UG', subject, questionType: 'PYQ', isPublished: true, isActive: true }).toArray();
    const contaminated = records.filter(q => {
      const text = q.questionText || "";
      const opts = q.options || [];
      return /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario/i.test(text) ||
             opts.some(opt => /Option [A-D]/i.test(opt.text || "")) ||
             text.trim().length < 5;
    });
    console.log(`Subject: ${subject} | Total: ${records.length} | Contaminated/Unverified: ${contaminated.length} | Eligible: ${records.length - contaminated.length}`);
  }
  await mongoose.disconnect();
}
check().catch(console.error);
