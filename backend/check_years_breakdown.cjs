const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const docs = await Question.find({
    subject: 'Biology',
    questionType: 'PYQ',
    examCode: 'NEET_UG',
    questionText: { $not: /NCERT PYQ|Authentic Previous Year Question|NEET \d{4} Biology Question/i }
  }).lean();
  
  const normalize = (t) => {
    return (t || '')
      .toLowerCase()
      .replace(/<[^>]*>/g, '')
      .replace(/\(neet pyq.*?\)/gi, '')
      .replace(/[\(\[].*?[\)\]]/g, '')
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  };
  
  const byYearMap = {};
  for (const q of docs) {
    const yr = q.examYear || 'Unknown';
    if (!byYearMap[yr]) {
      byYearMap[yr] = new Set();
    }
    byYearMap[yr].add(normalize(q.questionText));
  }
  
  for (const [yr, norms] of Object.entries(byYearMap)) {
    console.log('Year ' + yr + ' unique normalized questions:', norms.size);
  }
  
  await mongoose.disconnect();
})();
