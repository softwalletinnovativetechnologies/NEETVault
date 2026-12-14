const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const all = await Question.find({ subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true }).lean();
  console.log('Total active:', all.length);
  
  const normalize = (t) => {
    return (t || '')
      .toLowerCase()
      .replace(/<[^>]*>/g, '')
      .replace(/[\(\[].*?[\)\]]/g, '')
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  };
  
  const map = new Map();
  let dupCount = 0;
  for (const q of all) {
    const norm = normalize(q.questionText);
    if (!norm) continue;
    if (map.has(norm)) {
      dupCount++;
      await Question.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
    } else {
      map.set(norm, q._id);
    }
  }
  console.log('Duplicates deactivated:', dupCount);
  
  const finalCnt = await Question.countDocuments({ subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true });
  console.log('Final unique active Biology PYQs:', finalCnt);
  
  const breakdown = await Question.aggregate([
    { $match: { subject: 'Biology', questionType: 'PYQ', examCode: 'NEET_UG', isActive: true, isPublished: true } },
    { $group: { _id: '$examYear', count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
  console.log('Final Year breakdown:', breakdown);
  
  await mongoose.disconnect();
})();
