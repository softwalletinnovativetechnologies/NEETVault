const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function runAudit() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const baseQuery = { subject: 'Biology', examCode: 'NEET_UG', questionType: 'PYQ', isPublished: true };
  const allQs = await Question.find(baseQuery).lean();
  
  let pdfPlaceholders = [];
  let missingOptions = [];
  let corruptedOrIncomplete = [];
  let missingDiagrams = [];

  for (const q of allQs) {
    if (!q.questionText || q.questionText.trim() === '') {
      corruptedOrIncomplete.push(q);
    }
    if (!q.options || q.options.length < 4 || q.options.some(o => !o.text)) {
      missingOptions.push(q);
    }
    if (q.options && q.options.some(o => o.text && o.text.includes('See source PDF'))) {
      pdfPlaceholders.push(q);
    }
    if (q.questionText && (q.questionText.includes('figure') || q.questionText.includes('diagram') || q.questionText.includes('equation') || q.questionText.includes('table')) && !q.questionImage && !q.visualReference) {
      missingDiagrams.push(q);
    }
  }

  console.log('Total inspected:', allQs.length);
  console.log('Corrupted/Incomplete question text:', corruptedOrIncomplete.length);
  console.log('Missing/incomplete options:', missingOptions.length);
  console.log('PDF placeholders:', pdfPlaceholders.length);
  console.log('Missing diagram/formula references:', missingDiagrams.length);

  process.exit(0);
}

runAudit();
