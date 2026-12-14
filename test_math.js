const mongoose = require('mongoose');
require('dotenv').config();
async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  const mathDocs = await Question.find({ examCode: 'JEE_ADVANCED', subject: 'Mathematics' }).lean();
  console.log('Math docs total:', mathDocs.length);
  
  let pyqCount = 0;
  let practiceCount = 0;
  let activePub = 0;
  let inactivePub = 0;
  let validCount = 0;
  let invalidCount = 0;
  let duplicateCount = 0;
  
  const seenTexts = new Set();
  
  mathDocs.forEach((q, idx) => {
    if (q.questionType === 'PYQ') pyqCount++;
    if (q.questionType === 'PRACTICE') practiceCount++;
    if (q.isActive && q.isPublished && q.questionType === 'PYQ') activePub++;
    if ((!q.isActive || !q.isPublished) && q.questionType === 'PYQ') inactivePub++;
    
    if (q.questionType === 'PYQ') {
      const textNorm = (q.questionText || '').trim().toLowerCase();
      const hasValidOptions = Array.isArray(q.options) && q.options.length >= 4 && q.options.every(o => o.text && o.text.trim().length > 0);
      const hasValidAnswer = q.correctAnswer !== undefined && q.correctAnswer !== null && q.correctAnswer !== '';
      const hasExplanation = q.explanation && q.explanation.trim().length > 0;
      
      const isPlaceholder = textNorm.includes('mathematical expression') || textNorm.includes('placeholder') || textNorm.includes('option a') || textNorm.length < 15;
      
      if (seenTexts.has(textNorm)) {
        duplicateCount++;
        console.log(`Duplicate PYQ [${idx}] id: ${q._id}: ${textNorm.substring(0, 50)}...`);
      } else {
        seenTexts.add(textNorm);
      }
      
      if (hasValidOptions && hasValidAnswer && hasExplanation && !isPlaceholder) {
        validCount++;
      } else {
        invalidCount++;
        console.log(`Invalid PYQ [${idx}] id: ${q._id} | placeholder: ${isPlaceholder} | options: ${q.options ? q.options.length : 0} | answer: ${q.correctAnswer} | explanation: ${Boolean(q.explanation)}`);
      }
    }
  });
  
  console.log({ pyqCount, practiceCount, activePub, inactivePub, validCount, invalidCount, duplicateCount });
  process.exit(0);
}
run();
