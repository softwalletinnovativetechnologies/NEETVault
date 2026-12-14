const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });
const fs = require('fs');

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  // 1. First deactivate everything for Biology PYQ NEET_UG
  await Question.updateMany(
    { subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG' },
    { $set: { isActive: false, isPublished: false } }
  );
  
  // 2. Fetch all candidates that are NOT placeholders
  const candidates = await Question.find({
    subject: 'Biology',
    questionType: 'PYQ',
    examCode: 'NEET_UG',
    questionText: { 
      $not: /NCERT PYQ|Authentic Previous Year Question|NEET 2024 Biology Question|statements regarding.*is correct in NEET biology|What is the primary characteristic or functional significance|Variant|NEET 202[0-3] Biology Question/i 
    }
  }).lean();
  
  console.log('Total non-placeholder candidate records:', candidates.length);
  
  // Helper to normalize question text for unique deduplication
  const normalize = (t) => {
    return (t || '')
      .toLowerCase()
      .replace(/<[^>]*>/g, '')
      .replace(/\(neet pyq.*?\)/gi, '') // remove set/variant suffixes like (NEET PYQ 2011 - Set 2)
      .replace(/[\(\[].*?[\)\]]/g, '')
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  };
  
  const seenNorms = new Set();
  let retainedCount = 0;
  
  for (const q of candidates) {
    const norm = normalize(q.questionText);
    if (!norm) continue;
    
    // Check valid options
    if (!q.options || q.options.length !== 4 || q.options.some(o => !o.text || /^(Option [A-D]|Major biological characteristic)/i.test(o.text))) {
      continue;
    }
    
    if (seenNorms.has(norm)) {
      // Duplicate variant, skip (leave inactive)
      continue;
    }
    
    seenNorms.add(norm);
    
    // Activate and publish canonical unique question
    await Question.updateOne({ _id: q._id }, { $set: { isActive: true, isPublished: true } });
    retainedCount++;
  }
  
  console.log('Successfully retained & published unique verified Biology PYQs:', retainedCount);
  
  const finalCnt = await Question.countDocuments({ subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true });
  console.log('Final active & published Biology PYQ count:', finalCnt);
  
  const breakdown = await Question.aggregate([
    { $match: { subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true } },
    { $group: { _id: '$examYear', count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
  console.log('Final Year breakdown:', breakdown);

  const chapterBreakdown = await Question.aggregate([
    { $match: { subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true } },
    { $group: { _id: '$chapter', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  console.log('Chapter breakdown count:', chapterBreakdown.length);
  console.log('Top 5 chapters:', chapterBreakdown.slice(0, 5));

  await mongoose.disconnect();
})();
