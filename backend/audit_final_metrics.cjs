const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });
async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const allBio = await Question.find({ subject: 'Biology', questionType: 'PYQ' }).lean();
  let placeholders = 0;
  let dummyOptions = 0;
  let extRef = 0;
  let templates = 0;
  let unverified = 0;
  let verifiedGenuine = 0;
  let activeCount = 0;

  allBio.forEach(q => {
    const text = q.questionText || '';
    const isPlaceholder = text.includes('What is the primary characteristic') || text.includes('Which of the following is correct regarding') || text.includes('NEET 2024 Biology Question');
    const isDummyOpt = q.options && q.options.some(o => o.text && (o.text.includes('Option A for NEET') || o.text.includes('Core principle of Anatomy')));
    const isExtRef = text.includes('[Ref-Ext-');
    const isTemplate = (text.includes('NCERT PYQ') && text.includes('functional significance')) || text.includes('[BIO-RECON-');

    if (isPlaceholder) placeholders++;
    if (isDummyOpt) dummyOptions++;
    if (isExtRef) extRef++;
    if (isTemplate) templates++;

    const hasValidYear = q.examYear && q.examYear >= 2010 && q.examYear <= 2026;
    const hasValidSource = q.source && q.source.includes('NEET');

    if (!hasValidYear || !hasValidSource) {
      unverified++;
    } else {
      verifiedGenuine++;
    }

    if (q.isActive) activeCount++;
  });

  console.log({
    total: allBio.length,
    active: activeCount,
    placeholders,
    dummyOptions,
    extRef,
    templates,
    unverified,
    verifiedGenuine
  });

  process.exit(0);
}
run();
