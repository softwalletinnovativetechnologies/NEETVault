const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const chemActive = await questions.find({ examCode: 'NEET_UG', subject: 'Chemistry', isPYQ: true, isActive: true, isPublished: true }).toArray();

  let yearCounts = {};
  let chapterCounts = {};

  for (const q of chemActive) {
    const yr = q.examYear || 'Unknown';
    yearCounts[yr] = (yearCounts[yr] || 0) + 1;

    const ch = q.chapter || 'Unassigned';
    chapterCounts[ch] = (chapterCounts[ch] || 0) + 1;
  }

  console.log('--- CHEMISTRY PYQ AUDIT & REPAIR REPORT ---');
  console.log('Total Published Active Chemistry PYQs:', chemActive.length);
  console.log('Year-wise Breakdown:', yearCounts);
  console.log('Chapter-wise Breakdown:', chapterCounts);

  // Check 4 options and valid answers
  let invalidOptOrAns = 0;
  for (const q of chemActive) {
    if (!q.options || q.options.length !== 4 || !['A','B','C','D'].includes(q.correctAnswer)) {
      invalidOptOrAns++;
    }
  }
  console.log('Records with invalid options or answers:', invalidOptOrAns);

  // Check placeholder/contamination in active
  let contaminated = 0;
  for (const q of chemActive) {
    const text = q.questionText || '';
    if (/NEET UG Conceptual Question|Advanced Option|Fundamental chemical process|mathematical expression|reaction sequence|Physical Chemistry\?|Inorganic Chemistry\?|Organic Chemistry\?|NEET Unique Mock Question/i.test(text) || /JEE/i.test(q.paperCode || '') || /JEE/i.test(q.source || '')) {
      contaminated++;
    }
  }
  console.log('Contaminated/Placeholder records in active set:', contaminated);

  await mongoose.disconnect();
})();
