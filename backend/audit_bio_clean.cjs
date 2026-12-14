const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });
async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const allBio = await Question.find({ subject: 'Biology', questionType: 'PYQ' }).lean();
  console.log('Total fetched:', allBio.length);

  const genuine = allBio.filter(q => {
    const text = q.questionText || '';
    const isPlaceholder = text.includes('What is the primary characteristic') || text.includes('Which of the following is correct regarding') || text.includes('NEET 2024 Biology Question');
    const isDummyOpt = q.options && q.options.some(o => o.text && (o.text.includes('Option A for NEET') || o.text.includes('Core principle of Anatomy')));
    const isExtRef = text.includes('[Ref-Ext-');
    const isTemplate = text.includes('NCERT PYQ') && text.includes('functional significance');
    return !isPlaceholder && !isTemplate && !isExtRef && !isDummyOpt;
  });

  console.log('Genuine candidate count:', genuine.length);
  
  const uniqueMap = new Map();
  genuine.forEach(q => {
    const normText = (q.questionText || '').trim().toLowerCase().replace(/\\s+/g, ' ');
    if (!uniqueMap.has(normText)) {
      uniqueMap.set(normText, q);
    }
  });

  console.log('Unique genuine count:', uniqueMap.size);

  Array.from(uniqueMap.values()).slice(0, 5).forEach((q, i) => {
    console.log('--- Genuine [' + (i+1) + '] ---', q.questionText, 'Year:', q.examYear, 'Source:', q.source);
  });

  process.exit(0);
}
run();
