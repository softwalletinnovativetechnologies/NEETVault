const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  // 1. Deactivate all Biology PYQs
  await Question.updateMany(
    { subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG' },
    { $set: { isActive: false, isPublished: false } }
  );
  
  // 2. Fetch all candidates excluding placeholders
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
  
  const seenNorms = new Set();
  let activated = 0;
  
  for (const q of docs) {
    const norm = normalize(q.questionText);
    if (!norm) continue;
    
    // Check valid options
    if (!q.options || q.options.length !== 4 || q.options.some(o => !o.text || /^(Option [A-D]|Major biological characteristic)/i.test(o.text))) {
      continue;
    }
    
    // Deduplicate globally across years if question text is identical
    if (seenNorms.has(norm)) {
      continue;
    }
    
    seenNorms.add(norm);
    
    await Question.updateOne({ _id: q._id }, { $set: { isActive: true, isPublished: true } });
    activated++;
  }
  
  console.log('Activated unique genuine Biology PYQs:', activated);
  
  const finalCnt = await Question.countDocuments({ subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true });
  console.log('Final active & published count:', finalCnt);
  
  const breakdown = await Question.aggregate([
    { $match: { subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true } },
    { $group: { _id: '$examYear', count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
  console.log('Year-wise breakdown:', breakdown);

  const chapterBreakdown = await Question.aggregate([
    { $match: { subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true } },
    { $group: { _id: '$chapter', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  console.log('Chapter count:', chapterBreakdown.length);
  console.log('Top chapters:', chapterBreakdown.slice(0, 5));

  await mongoose.disconnect();
})();
