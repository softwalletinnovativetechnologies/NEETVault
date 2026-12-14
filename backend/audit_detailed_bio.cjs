const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });
async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const allBio = await Question.find({ subject: 'Biology', questionType: 'PYQ' }).lean();

  const metrics = {
    total: allBio.length,
    placeholders: 0,
    dummyOptions: 0,
    extRef: 0,
    templates: 0,
    exactDuplicates: 0,
    nearDuplicates: 0,
    unverified: 0,
    verifiedGenuine: 0
  };

  const seenTexts = new Set();
  const validQuestions = [];

  allBio.forEach(q => {
    const text = q.questionText || '';
    const isPlaceholder = text.includes('What is the primary characteristic') || text.includes('Which of the following is correct regarding') || text.includes('NEET 2024 Biology Question');
    const isDummyOpt = q.options && q.options.some(o => o.text && (o.text.includes('Option A for NEET') || o.text.includes('Core principle of Anatomy')));
    const isExtRef = text.includes('[Ref-Ext-');
    const isTemplate = (text.includes('NCERT PYQ') && text.includes('functional significance')) || text.includes('[BIO-RECON-');

    if (isPlaceholder) metrics.placeholders++;
    if (isDummyOpt) metrics.dummyOptions++;
    if (isExtRef) metrics.extRef++;
    if (isTemplate) metrics.templates++;

    if (isPlaceholder || isDummyOpt || isExtRef || isTemplate) {
      return;
    }

    const normText = text.trim().toLowerCase().replace(/\\s+/g, ' ');
    if (seenTexts.has(normText)) {
      metrics.exactDuplicates++;
      return;
    }
    seenTexts.add(normText);

    // Check year and source verification
    if (!q.examYear || q.examYear < 2010 || q.examYear > 2026 || !q.source || !q.source.includes('NEET')) {
      metrics.unverified++;
      return;
    }

    metrics.verifiedGenuine++;
    validQuestions.push(q);
  });

  console.log('AUDIT METRICS:', metrics);
  console.log('Valid unique genuine questions count:', validQuestions.length);

  process.exit(0);
}
run();
