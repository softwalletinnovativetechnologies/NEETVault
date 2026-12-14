const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }), 'questions');

  const docs = await Question.find({ subject: 'Biology', questionType: 'PYQ', isActive: true, isPublished: true }).lean();
  console.log('Total Active & Published Biology PYQs inspected:', docs.length);

  let placeholders = 0;
  let invalidOpts = 0;
  let duplicates = 0;
  let unverified = 0;
  const seenNorms = new Set();
  const normalize = (t) => (t || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  const validDocsToKeep = [];
  const idsToDeactivate = [];

  for (const q of docs) {
    const text = q.questionText || '';
    const hasPlaceholder = text.includes('Placeholder') || text.includes('Option A for NEET') || text.includes('NEET Biology Question') || text.includes('NCERT PYQ') || text.includes('[QID-');
    const hasInvalidOptions = !q.options || q.options.length !== 4 || q.options.some(o => !o || !o.text || o.text.trim() === '');
    const norm = normalize(text);
    const isDuplicate = seenNorms.has(norm);
    const isUnverified = !q.source || q.source === 'NEETVault' || !q.examYear;

    if (hasPlaceholder) {
      placeholders++;
      idsToDeactivate.push(q._id);
      continue;
    }
    if (hasInvalidOptions) {
      invalidOpts++;
      idsToDeactivate.push(q._id);
      continue;
    }
    if (isDuplicate) {
      duplicates++;
      idsToDeactivate.push(q._id);
      continue;
    }
    if (isUnverified) {
      unverified++;
      idsToDeactivate.push(q._id);
      continue;
    }

    seenNorms.add(norm);
    validDocsToKeep.push(q);
  }

  console.log('--- FORENSIC AUDIT RESULTS ---');
  console.log('1. Original Active Biology Document Count:', docs.length);
  console.log('2. Placeholders / Generated flagged:', placeholders);
  console.log('3. Invalid Options flagged:', invalidOpts);
  console.log('4. Duplicate Records flagged:', duplicates);
  console.log('5. Unverified Records flagged:', unverified);
  console.log('6. Number of Valid Authentic Unique PYQs remaining:', validDocsToKeep.length);
  console.log('7. Number of Records to Deactivate:', idsToDeactivate.length);

  process.exit(0);
}

run();
