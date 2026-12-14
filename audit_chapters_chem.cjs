const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const allChem = await questions.find({ examCode: 'NEET_UG', subject: 'Chemistry', isPYQ: true }).toArray();
  const byChapter = {};
  for (const q of allChem) {
    const text = q.questionText || '';
    const isPlaceholder = /NEET UG Conceptual Question|Advanced Option|Fundamental chemical process|mathematical expression|reaction sequence|Physical Chemistry\?|Inorganic Chemistry\?|Organic Chemistry\?/i.test(text);
    const isJee = /JEE|Advanced|Mathematics/i.test(q.paperCode || '') || /JEE/i.test(q.source || '');
    if (!isPlaceholder && !isJee) {
      const ch = q.chapter || 'Unassigned';
      byChapter[ch] = (byChapter[ch] || 0) + 1;
    }
  }
  console.log('Genuine Chemistry PYQs by Chapter:', byChapter);

  await mongoose.disconnect();
})();
