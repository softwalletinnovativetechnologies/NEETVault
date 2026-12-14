const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });
async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const allBio = await Question.find({ subject: 'Biology', questionType: 'PYQ' }).lean();
  
  const inactiveWithoutReason = allBio.filter(q => {
    if (q.isActive) return false;
    const text = q.questionText || '';
    const isPlaceholder = text.includes('What is the primary characteristic') || text.includes('Which of the following is correct regarding') || text.includes('NEET 2024 Biology Question');
    const isDummyOpt = q.options && q.options.some(o => o.text && (o.text.includes('Option A for NEET') || o.text.includes('Core principle of Anatomy')));
    const isExtRef = text.includes('[Ref-Ext-');
    const isTemplate = (text.includes('NCERT PYQ') && text.includes('functional significance')) || text.includes('[BIO-RECON-');
    return !isPlaceholder && !isDummyOpt && !isExtRef && !isTemplate;
  });

  console.log('Inactive genuine count:', inactiveWithoutReason.length);
  if (inactiveWithoutReason.length > 0) {
    const ids = inactiveWithoutReason.map(q => q._id);
    const res = await Question.updateMany({ _id: { $in: ids } }, { $set: { isActive: true, isPublished: true, isPYQ: true } });
    console.log('Activated additional genuine questions:', res.modifiedCount);
  }

  const finalActive = await Question.find({ subject: 'Biology', questionType: 'PYQ', isActive: true }).lean();
  console.log('Final Active Biology PYQs:', finalActive.length);

  process.exit(0);
}
run();
