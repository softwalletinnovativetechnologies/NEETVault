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
  
  // Deactivate all first
  await Question.updateMany(
    { subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG' },
    { $set: { isActive: false, isPublished: false } }
  );
  
  let activated = 0;
  for (const [norm, list] of groups.entries()) {
    list.sort((a, b) => (b.examYear || 0) - (a.examYear || 0));
    const canonical = list[0];
    
    if (!canonical.options || canonical.options.length !== 4) continue;
    
    await Question.updateOne(
      { _id: canonical._id },
      { $set: { isActive: true, isPublished: true } }
    );
    activated++;
  }
  
  console.log('Activated canonical unique questions across years:', activated);
  
  const finalCnt = await Question.countDocuments({
    subject: 'Biology',
    questionType: 'PYQ',
    examCode: 'NEET_UG',
    isActive: true,
    isPublished: true
  });
  console.log('Final active & published count:', finalCnt);
  
  const breakdown = await Question.aggregate([
    { $match: { subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true } },
    { $group: { _id: '$examYear', count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
  console.log('Year breakdown:', breakdown);

  await mongoose.disconnect();
})();
