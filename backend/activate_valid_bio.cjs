const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const inactiveDocs = await Question.find({
    subject: 'Biology',
    questionType: 'PYQ',
    examCode: 'NEET_UG',
    isActive: false,
    questionText: { 
      $not: /Authentic Previous Year Question|NEET 2024 Biology Question|Variant|statements regarding.*is correct in NEET biology|What is the primary characteristic or functional significance|NCERT PYQ|NEET 202[0-3] Biology Question/i 
    }
  }).lean();
  
  console.log('Found inactive valid candidate records:', inactiveDocs.length);
  
  const normalize = (t) => {
    return (t || '')
      .toLowerCase()
      .replace(/<[^>]*>/g, '')
      .replace(/[\(\[].*?[\)\]]/g, '')
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  };
  
  const activeDocs = await Question.find({ subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true }).lean();
  const activeNorms = new Set(activeDocs.map(q => normalize(q.questionText)));
  
  let activatedCount = 0;
  for (const q of inactiveDocs) {
    const norm = normalize(q.questionText);
    if (!norm || activeNorms.has(norm)) continue;
    
    if (!q.options || q.options.length !== 4 || q.options.some(o => !o.text || /^(Option [A-D]|Major biological characteristic)/i.test(o.text))) continue;
    
    activeNorms.add(norm);
    await Question.updateOne({ _id: q._id }, { $set: { isActive: true, isPublished: true } });
    activatedCount++;
  }
  
  console.log('Successfully activated additional genuine unique Biology PYQs:', activatedCount);
  
  const finalCnt = await Question.countDocuments({ subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true });
  console.log('Final active & published Biology PYQ count:', finalCnt);
  
  const breakdown = await Question.aggregate([
    { $match: { subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true } },
    { $group: { _id: '$examYear', count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
  console.log('Final Year breakdown:', breakdown);
  
  await mongoose.disconnect();
})();
