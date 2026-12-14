const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });
async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const allBio = await Question.find({ subject: 'Biology', questionType: 'PYQ' }).lean();
  
  const seen = new Set();
  const validIds = [];
  const invalidIds = [];

  allBio.forEach(q => {
    const text = q.questionText || '';
    const isPlaceholder = text.includes('What is the primary characteristic') || text.includes('Which of the following is correct regarding') || text.includes('NEET 2024 Biology Question');
    const isDummyOpt = q.options && q.options.some(o => o.text && (o.text.includes('Option A for NEET') || o.text.includes('Core principle of Anatomy')));
    const isExtRef = text.includes('[Ref-Ext-');
    const isTemplate = (text.includes('NCERT PYQ') && text.includes('functional significance')) || text.includes('[BIO-RECON-');

    if (isPlaceholder || isDummyOpt || isExtRef || isTemplate) {
      invalidIds.push(q._id);
      return;
    }

    const norm = text.trim().toLowerCase().replace(/\\s+/g, ' ');
    if (seen.has(norm)) {
      invalidIds.push(q._id);
      return;
    }
    seen.add(norm);
    validIds.push(q._id);
  });

  console.log('Valid unique Biology PYQs:', validIds.length);
  console.log('Invalid/duplicate to deactivate:', invalidIds.length);

  const res = await Question.updateMany({ _id: { $in: validIds } }, { $set: { isActive: true, isPublished: true, isPYQ: true } });
  console.log('Activated valid:', res.modifiedCount);

  const resInv = await Question.updateMany({ _id: { $in: invalidIds } }, { $set: { isActive: false, isPublished: false, isPYQ: false } });
  console.log('Deactivated invalid:', resInv.modifiedCount);

  const finalActive = await Question.find({ subject: 'Biology', questionType: 'PYQ', isActive: true }).lean();
  console.log('Final Active Unique Biology PYQs:', finalActive.length);

  process.exit(0);
}
run();
