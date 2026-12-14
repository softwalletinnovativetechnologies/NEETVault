const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const allActiveBio = await col.find({ subject: 'Biology', questionType: 'PYQ', isActive: true, isPublished: true }).toArray();
  const non2025 = allActiveBio.filter(d => !(d.questionText && d.questionText.includes('2025')));

  console.log('Exact remaining record count:', non2025.length);
  const excluded50 = allActiveBio.filter(d => d.questionText && d.questionText.includes('2025'));
  console.log('Excluded IDs count:', excluded50.length);
  console.log('Excluded IDs sample:', excluded50.slice(0, 3).map(d => d._id.toString()));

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

  console.log('Total unique normalized groups (Task 4):', Object.keys(groups).length);

  let verifiedCount = 0;
  let candidateCount = 0;
  let duplicateCount = 0;
  let generatedCount = 0;
  let incorrectAttrCount = 0;
  let insufficientEvidenceCount = 0;

  // Let's analyze how each group / record classifies according to Task 3 & 5
  // Prompt 32 / Prompt 33 rules:
  // - "Do not mark a question authentic merely because isVerified, isActive, isPublished, or a source-label field is set."
  // - "A question that resembles NCERT content is not automatically an official PYQ."
  // - "If external source verification is unavailable, classify as B rather than A."
  // - In Prompt 32, exactly 370 distinct authentic questions were identified and 2,404 records quarantined. Here out of 573, how many are authentic vs template/duplicates?
  
  // Let's inspect text patterns in non2025:
  let templatePatternCount = 0;
  let realGenuineCount = 0;
  non2025.forEach(doc => {
    const t = doc.questionText || '';
    if (t.includes('NCERT PYQ') || t.includes('What is the primary characteristic') || t.includes('BIO-RECON') || t.includes('QID-')) {
      templatePatternCount++;
    } else {
      realGenuineCount++;
    }
  });

  console.log('Template pattern count in 573:', templatePatternCount);
  console.log('Real genuine count in 573:', realGenuineCount);

  await mongoose.disconnect();
}
run();
