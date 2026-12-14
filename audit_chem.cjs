const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const coll = db.collection('questions');

  const allChem = await coll.find({ examCode: 'NEET_UG', subject: 'Chemistry', isPYQ: true }).toArray();
  console.log('Total Chemistry NEET_UG isPYQ:', allChem.length);

  let byYear = {};
  let byStatus = { activePublished: 0, activeUnpublished: 0, inactivePublished: 0, inactiveUnpublished: 0 };
  let syntheticOrPlaceholder = 0;
  let jeeContamination = 0;
  let genericOptionsCount = 0;
  let invalidAnswersCount = 0;

  for (const q of allChem) {
    const year = q.examYear || 'Unknown';
    byYear[year] = (byYear[year] || 0) + 1;

    if (q.isActive && q.isPublished) byStatus.activePublished++;
    else if (q.isActive && !q.isPublished) byStatus.activeUnpublished++;
    else if (!q.isActive && q.isPublished) byStatus.inactivePublished++;
    else byStatus.inactiveUnpublished++;

    const text = q.questionText || '';
    if (/NEET UG Conceptual Question|Advanced Option|Fundamental chemical process|mathematical expression|reaction sequence|Physical Chemistry\?|Inorganic Chemistry\?|Organic Chemistry\?/i.test(text)) {
      syntheticOrPlaceholder++;
    }
    if (/JEE|Advanced|Mathematics/i.test(q.paperCode || '') || /JEE/i.test(text) || /JEE/i.test(q.source || '')) {
      jeeContamination++;
    }
    const opts = q.options || [];
    if (opts.some(o => /Option [A-D]/i.test(o.text || ''))) {
      genericOptionsCount++;
    }
    if (!['A','B','C','D',0,1,2,3].includes(q.correctAnswer)) {
      invalidAnswersCount++;
    }
  }

  console.log('By Year:', byYear);
  console.log('By Status:', byStatus);
  console.log('Synthetic/Placeholder:', syntheticOrPlaceholder);
  console.log('JEE Contamination:', jeeContamination);
  console.log('Generic Options:', genericOptionsCount);
  console.log('Invalid Answers:', invalidAnswersCount);

  await mongoose.disconnect();
})();
