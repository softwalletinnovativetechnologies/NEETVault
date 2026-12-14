const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const allBio = await Question.find({ subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG' }).lean();
  
  const normalizeText = (txt) => {
    return (txt || '')
      .toLowerCase()
      .replace(/<[^>]*>/g, '')
      .replace(/[\(\[].*?[\)\]]/g, '')
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  };
  
  const seen = new Map();
  let deactivatedCount = 0;
  
  for (const q of allBio) {
    if (!q.isActive || !q.isPublished) continue;
    
    const norm = normalizeText(q.questionText);
    if (!norm) continue;
    
    if (seen.has(norm)) {
      await Question.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
      deactivatedCount++;
    } else {
      seen.set(norm, q._id);
    }
  }
  
  console.log('Deactivated additional duplicates:', deactivatedCount);
  
  const finalActive = await Question.countDocuments({ subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true });
  console.log('Final active & published Biology PYQs:', finalActive);
  
  const yearBreakdown = await Question.aggregate([
    { $match: { subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true } },
    { $group: { _id: '$examYear', count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
  console.log('Final Year-wise breakdown:', yearBreakdown);

  await mongoose.disconnect();
})();
