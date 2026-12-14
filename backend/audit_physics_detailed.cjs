const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function auditPhysicsDetailed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const physicsPyqs = await col.find({
    subject: 'Physics',
    questionType: 'PYQ'
  }).toArray();

  console.log(`TOTAL Physics PYQ records: ${physicsPyqs.length}`);

  const active = physicsPyqs.filter(q => q.isActive === true);
  const published = physicsPyqs.filter(q => q.isPublished === true);
  const activePublished = physicsPyqs.filter(q => q.isActive === true && q.isPublished === true);

  console.log(`  Active: ${active.length} | Published: ${published.length} | Active & Published: ${activePublished.length}`);

  const byExam = {};
  physicsPyqs.forEach(q => {
    const k = q.examCode || 'NO_EXAM_CODE';
    byExam[k] = (byExam[k] || 0) + 1;
  });
  console.log('  By examCode:', byExam);

  const bySource = {};
  physicsPyqs.forEach(q => {
    const s = q.source || 'NO_SOURCE';
    bySource[s] = (bySource[s] || 0) + 1;
  });
  console.log('  By source:', bySource);

  const byYear = {};
  physicsPyqs.forEach(q => {
    const y = q.year || q.examYear || 'NO_YEAR';
    byYear[y] = (byYear[y] || 0) + 1;
  });
  console.log('  By year/examYear:', byYear);

  // Let's check completeness & authenticity
  const isComplete = (q) =>
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    q.options.every(o => o && typeof o.text === 'string' && o.text.trim().length > 0) &&
    ['A', 'B', 'C', 'D'].includes(q.correctAnswer);

  const isPlaceholder = (t) =>
    !t ||
    /Option [A-D] for/i.test(t) ||
    /Question #/i.test(t) ||
    /NEET Unique Mock Question/i.test(t) ||
    /Sample Question/i.test(t) ||
    /Dummy Question/i.test(t) ||
    /^q\d+$/i.test(String(t).trim()) ||
    String(t).trim().length < 15;

  let ph = 0, invalid = 0, dupes = 0, valid = 0;
  const seen = new Map();
  const validRecords = [];

  for (const q of physicsPyqs) {
    const t = (q.questionText || '').trim();
    if (isPlaceholder(t)) {
      ph++;
      continue;
    }
    if (!isComplete(q)) {
      invalid++;
      continue;
    }
    const norm = t.toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(norm)) {
      dupes++;
      continue;
    }
    seen.set(norm, q._id.toString());
    valid++;
    validRecords.push(q);
  }

  console.log(`\nPhysics PYQ Quality Breakdown:`);
  console.log(`  Placeholder / Fabricated: ${ph}`);
  console.log(`  Invalid / Incomplete Options/Answer: ${invalid}`);
  console.log(`  Duplicates: ${dupes}`);
  console.log(`  Valid Unique Physics PYQs: ${valid}`);

  // Breakdown of valid records by year and examCode
  const validByYear = {};
  const validBySource = {};
  validRecords.forEach(q => {
    const y = q.year || q.examYear || 'NO_YEAR';
    validByYear[y] = (validByYear[y] || 0) + 1;
    const s = q.source || 'NO_SOURCE';
    validBySource[s] = (validBySource[s] || 0) + 1;
  });

  console.log('  Valid by year:', validByYear);
  console.log('  Valid by source:', validBySource);

  await mongoose.disconnect();
}

auditPhysicsDetailed().catch(console.error);
