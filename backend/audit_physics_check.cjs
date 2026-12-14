const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const activeQuestions = await Question.find({ subject: 'Physics', questionType: 'PYQ', isPublished: true, isActive: true }).lean();
  console.log('Total Active Physics PYQs:', activeQuestions.length);

  const textCounts = {};
  const normTextCounts = {};
  let emptyOptionsCount = 0;
  let missingAnswerCount = 0;
  let placeholderCount = 0;

  for (const q of activeQuestions) {
    const txt = (q.questionText || '').trim();
    if (txt === '') placeholderCount++;
    textCounts[txt] = (textCounts[txt] || 0) + 1;

    const norm = txt.toLowerCase().replace(/\s+/g, ' ');
    normTextCounts[norm] = (normTextCounts[norm] || 0) + 1;

    if (!q.options || q.options.length !== 4 || q.options.some(o => !o.text)) {
      emptyOptionsCount++;
    }
    if (!q.correctAnswer) {
      missingAnswerCount++;
    }
  }

  const exactDupes = Object.entries(textCounts).filter(([t, count]) => count > 1);
  const normDupes = Object.entries(normTextCounts).filter(([t, count]) => count > 1);

  console.log('Exact text duplicates count:', exactDupes.length);
  console.log('Normalized text duplicates count:', normDupes.length);
  console.log('Empty/missing question text:', placeholderCount);
  console.log('Invalid options:', emptyOptionsCount);
  console.log('Missing correctAnswer:', missingAnswerCount);

  await mongoose.disconnect();
}
run();
