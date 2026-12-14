const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const allChem = await questions.find({ examCode: 'NEET_UG', subject: 'Chemistry', isPYQ: true }).toArray();
  
  let valid = [];
  for (const q of allChem) {
    const text = q.questionText || '';
    const opts = q.options || [];
    const isPlaceholder = /NEET UG Conceptual Question|Advanced Option|Fundamental chemical process|mathematical expression|reaction sequence|Physical Chemistry\?|Inorganic Chemistry\?|Organic Chemistry\?|NEET Unique Mock Question/i.test(text);
    const isJee = /JEE|Advanced|Mathematics/i.test(q.paperCode || '') || /JEE/i.test(q.source || '');
    const isGenericOpts = opts.some(o => /Option [A-D]/i.test(o.text || ''));

    if (!isPlaceholder && !isJee && !isGenericOpts && opts.length === 4 && ['A','B','C','D'].includes(q.correctAnswer)) {
      valid.push(q);
    }
  }

  console.log('Strictly verified genuine Chemistry PYQs:', valid.length);
  let byYear = {};
  valid.forEach(q => byYear[q.examYear] = (byYear[q.examYear] || 0) + 1);
  console.log('Verified by year:', byYear);

  await mongoose.disconnect();
})();
