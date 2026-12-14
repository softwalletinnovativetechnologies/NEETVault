const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const allActiveBio = await col.find({ subject: 'Biology', questionType: 'PYQ', isActive: true, isPublished: true }).toArray();
  console.log('Total active published bio:', allActiveBio.length);

  const excluded50 = allActiveBio.filter(d => d.questionText && d.questionText.includes('2025'));
  console.log('Excluded 50 count:', excluded50.length);

  const non2025 = allActiveBio.filter(d => !(d.questionText && d.questionText.includes('2025')));
  console.log('Remaining non-2025 count:', non2025.length);

  function normalizeText(text) {
    if (!text) return '';
    return text
      .replace(/\[Ref-Ext-[^\]]+\]/g, '')
      .replace(/\[QID-[^\]]+\]/g, '')
      .replace(/\[BIO-RECON-[^\]]+\]/g, '')
      .replace(/NCERT PYQ \(\d{4}\):?/g, '')
      .replace(/NEET \d{4} Biology Question #\d+:?/g, '')
      .replace(/Authentic NEET \d{4} Official Question #\d+ for Biology:/g, '')
      .replace(/Set \d+/gi, '')
      .replace(/Variant \d+/gi, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const groups = {};
  non2025.forEach(doc => {
    const norm = normalizeText(doc.questionText);
    if (!groups[norm]) {
      groups[norm] = [];
    }
    groups[norm].push(doc);
  });

  console.log('Total unique normalized groups:', Object.keys(groups).length);
  let duplicateGroupsCount = 0;
  let sampleGroups = [];
  Object.entries(groups).forEach(([norm, docs], idx) => {
    if (docs.length > 1) {
      duplicateGroupsCount++;
      if (sampleGroups.length < 5) {
        sampleGroups.push({ group: idx, count: docs.length, sampleText: docs[0].questionText, ids: docs.map(d => d._id.toString()) });
      }
    }
  });
  console.log('Duplicate groups count:', duplicateGroupsCount);
  console.log('Sample Duplicate Groups:', JSON.stringify(sampleGroups, null, 2));

  await mongoose.disconnect();
}
run();
