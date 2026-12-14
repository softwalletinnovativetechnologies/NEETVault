const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const allCand = await Question.find({
    subject: 'Biology',
    questionType: 'PYQ',
    examCode: 'NEET_UG'
  }).lean();
  
  console.log('Total Biology PYQs in DB:', allCand.length);
  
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
  
  const groups = new Map(); // norm -> array of docs
  for (const q of allCand) {
    const text = q.questionText || '';
    if (/Authentic Previous Year Question|NEET 2024 Biology Question|statements regarding.*is correct in NEET biology|What is the primary characteristic or functional significance|Variant|NEET 202[0-3] Biology Question|NCERT PYQ/i.test(text)) {
      continue; // skip placeholders
    }
    const norm = normalize(text);
    if (!norm) continue;
    
    if (!groups.has(norm)) {
      groups.set(norm, []);
    }
    groups.get(norm).push(q);
  }
  
  console.log('Total unique valid question groups:', groups.size);
  
  // Deactivate all first
  await Question.updateMany({ subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG' }, { $set: { isActive: false, isPublished: false } });
  
  let activatedCount = 0;
  for (const [norm, docs] of groups.entries()) {
    // Pick the first doc as canonical
    const canonical = docs[0];
    await Question.updateOne({ _id: canonical._id }, { $set: { isActive: true, isPublished: true } });
    activatedCount++;
  }
  
  console.log('Activated unique canonical Biology PYQs:', activatedCount);
  
  const finalCnt = await Question.countDocuments({ subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true });
  console.log('Final active & published Biology count:', finalCnt);
  
  const breakdown = await Question.aggregate([
    { $match: { subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true } },
    { $group: { _id: '$examYear', count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
  console.log('Year breakdown:', breakdown);

  await mongoose.disconnect();
})();
