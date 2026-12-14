const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function runDetailedAudit() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const baseQuery = { subject: 'Biology', examCode: 'NEET_UG', questionType: 'PYQ', isPublished: true };
  const allQs = await Question.find(baseQuery).lean();
  
  const pdfPlaceholders = [];
  const missingDiagrams = [];

  for (const q of allQs) {
    if (q.options && q.options.some(o => o.text && o.text.includes('See source PDF'))) {
      pdfPlaceholders.push({
        id: q._id.toString(),
        examYear: q.examYear,
        paperCode: q.paperCode,
        questionNumber: q.questionNumber,
        questionText: q.questionText,
        options: q.options
      });
    }
    if (q.questionText && (q.questionText.includes('figure') || q.questionText.includes('diagram') || q.questionText.includes('equation') || q.questionText.includes('table')) && !q.questionImage && !q.visualReference) {
      missingDiagrams.push({
        id: q._id.toString(),
        examYear: q.examYear,
        paperCode: q.paperCode,
        questionNumber: q.questionNumber,
        questionText: q.questionText
      });
    }
  }

  console.log('=== PDF PLACEHOLDERS (Total:', pdfPlaceholders.length, ') ===');
  pdfPlaceholders.forEach(p => {
    console.log(`[ID: ${p.id}] ${p.paperCode} Q${p.questionNumber} (${p.examYear})`);
    console.log(`  Text: ${p.questionText}`);
    console.log(`  Options: ${JSON.stringify(p.options)}`);
  });

  console.log('\n=== MISSING DIAGRAM / FORMULA REFERENCES (Total:', missingDiagrams.length, ') ===');
  missingDiagrams.slice(0, 15).forEach(d => {
    console.log(`[ID: ${d.id}] ${d.paperCode} Q${d.questionNumber} (${d.examYear}): ${d.questionText}`);
  });

  process.exit(0);
}

runDetailedAudit();
