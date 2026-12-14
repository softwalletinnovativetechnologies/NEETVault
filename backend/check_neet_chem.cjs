const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');
  
  const neetChem = await questions.find({ examCode: 'NEET_UG', subject: 'Chemistry', questionType: 'PYQ', isPublished: true, isActive: true }).toArray();
  console.log('Total active published NEET UG Chemistry PYQs:', neetChem.length);
  
  const contaminated = neetChem.filter(q => {
    const text = q.questionText || "";
    const opts = q.options || [];
    return /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario/i.test(text) ||
           opts.some(opt => /Option [A-D]/i.test(opt.text || "")) ||
           text.trim().length < 5;
  });
  console.log('Contaminated/Suspicious NEET UG Chemistry records:', contaminated.length);
  if (contaminated.length > 0) {
    console.log('Sample contaminated:', contaminated.slice(0, 3).map(q => ({
      id: q._id,
      text: q.questionText,
      options: q.options,
      examCode: q.examCode,
      source: q.source
    })));
  }

  // Check unique questions by questionText or _id
  const uniqueTexts = new Set();
  const duplicates = [];
  neetChem.forEach(q => {
    const cleanText = (q.questionText || "").trim().toLowerCase();
    if (uniqueTexts.has(cleanText)) {
      duplicates.push(q._id);
    } else {
      uniqueTexts.add(cleanText);
    }
  });
  console.log('Duplicate NEET UG Chemistry records by text:', duplicates.length);

  await mongoose.disconnect();
}

check().catch(console.error);
