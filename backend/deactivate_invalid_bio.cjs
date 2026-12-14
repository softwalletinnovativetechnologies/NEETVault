const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });
async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const allBio = await Question.find({ subject: 'Biology', questionType: 'PYQ' }).lean();

  let modifiedCount = 0;
  for (const q of allBio) {
    const text = q.questionText || '';
    const isPlaceholder = text.includes('What is the primary characteristic') || text.includes('Which of the following is correct regarding') || text.includes('NEET 2024 Biology Question');
    const isDummyOpt = q.options && q.options.some(o => o.text && (o.text.includes('Option A for NEET') || o.text.includes('Core principle of Anatomy')));
    const isExtRef = text.includes('[Ref-Ext-');
    const isTemplate = (text.includes('NCERT PYQ') && text.includes('functional significance')) || text.includes('[BIO-RECON-');

    if (isPlaceholder || isDummyOpt || isExtRef || isTemplate) {
      if (q.isActive || q.isPublished || q.isPYQ) {
        await Question.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false, isPYQ: false } });
        modifiedCount++;
      }
    }
  }

  console.log('Deactivated invalid/placeholder/duplicate Biology PYQs:', modifiedCount);
  process.exit(0);
}
run();
