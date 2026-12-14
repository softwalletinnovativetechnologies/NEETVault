const mongoose = require('mongoose');

async function forensicAudit() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const allBio = await col.find({ examCode: 'NEET_UG', subject: /biology/i, questionType: 'PYQ' }).toArray();
  console.log('Total Biology PYQs:', allBio.length);

  let refExtCount = 0;
  let placeholderCount = 0;
  let invalidOptionsCount = 0;
  let missingAnswerCount = 0;
  let duplicateGroups = {};

  const normalize = (str) => (str || '').toLowerCase().replace(/\[ref-ext-[^\]]+\]/g, '').replace(/\s+/g, ' ').trim();

  allBio.forEach(q => {
    const text = q.questionText || '';
    if (/\[Ref-Ext-/i.test(text)) refExtCount++;
    if (/NEET\s*202\d.*Question\s*#\d/i.test(text) || /Option\s+[A-D]\s+for\s+NEET/i.test(text)) placeholderCount++;
    if (!q.options || q.options.length !== 4 || q.options.some(opt => !opt || typeof opt !== 'string' || opt.trim() === '')) {
      invalidOptionsCount++;
    }
    if (q.correctAnswer === undefined || q.correctAnswer === null || q.correctAnswer === '') {
      missingAnswerCount++;
    }

    const normText = normalize(text);
    if (!duplicateGroups[normText]) duplicateGroups[normText] = [];
    duplicateGroups[normText].push(q._id);
  });

  const duplicates = Object.entries(duplicateGroups).filter(([k, ids]) => ids.length > 1);
  let totalDuplicateRecords = duplicates.reduce((sum, [k, ids]) => sum + (ids.length - 1), 0);

  console.log('=== FORENSIC AUDIT REPORT ===');
  console.log('Total Biology PYQs in DB:', allBio.length);
  console.log('Ref-Ext records:', refExtCount);
  console.log('Placeholder records:', placeholderCount);
  console.log('Invalid options (not 4):', invalidOptionsCount);
  console.log('Missing answer fields:', missingAnswerCount);
  console.log('Unique normalized question texts:', Object.keys(duplicateGroups).length);
  console.log('Duplicate groups:', duplicates.length);
  console.log('Total excess duplicate records:', totalDuplicateRecords);

  mongoose.disconnect();
}

forensicAudit();
