const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const allChem = await questions.find({ examCode: 'NEET_UG', subject: 'Chemistry', isPYQ: true }).toArray();
  
  let genuineCount = 0;
  let nonGenuineCount = 0;
  for (const q of allChem) {
    const text = q.questionText || '';
    const opts = q.options || [];
    const isPlaceholder = /NEET UG Conceptual Question|Advanced Option|Fundamental chemical process|mathematical expression|reaction sequence|Physical Chemistry\?|Inorganic Chemistry\?|Organic Chemistry\?/i.test(text);
    const isGenericOpts = opts.some(o => /Option [A-D]/i.test(o.text || ''));
    const isJee = /JEE|Advanced|Mathematics/i.test(q.paperCode || '') || /JEE/i.test(text);

    if (!isPlaceholder && !isGenericOpts && !isJee && opts.length === 4 && ['A','B','C','D'].includes(q.correctAnswer)) {
      genuineCount++;
    } else {
      nonGenuineCount++;
    }
  }
  console.log('Genuine:', genuineCount, 'Non-genuine:', nonGenuineCount);
  await mongoose.disconnect();
})();
