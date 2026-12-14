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
  
  const groups = new Map();
  for (const q of docs) {
    const norm = normalize(q.questionText);
    if (!norm) continue;
    if (!groups.has(norm)) {
      groups.set(norm, []);
    }
    groups.get(norm).push(q);
  }
  
  let multiYearCount = 0;
  for (const [norm, list] of groups.entries()) {
    const years = [...new Set(list.map(l => l.examYear))];
    if (years.length > 1) {
      multiYearCount++;
      if (multiYearCount <= 5) {
        console.log('Multi-year question:', norm.substring(0, 50), 'Years:', years, 'Total variants:', list.length);
      }
    }
  }
  console.log('Total questions appearing in multiple years:', multiYearCount);
  console.log('Total distinct normalized questions across all candidate docs:', groups.size);
  
  await mongoose.disconnect();
})();
