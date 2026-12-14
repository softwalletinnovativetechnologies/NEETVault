const mongoose = require('mongoose');
const fs = require('fs');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }), 'questions');

  const docs = await Question.find({ subject: 'Biology', questionType: 'PYQ', isActive: true, isPublished: true }).lean();
  console.log('Total Active & Published Biology PYQs inspected:', docs.length);

  // Backup active docs
  fs.writeFileSync('backend/backup_bio_forensic_' + Date.now() + '.json', JSON.stringify(docs, null, 2));

  let placeholders = 0;
  let invalidOpts = 0;
  let duplicates = 0;
  let unverified = 0;
  const seenNorms = new Set();
  const normalize = (t) => (t || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  const validIds = [];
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
    validIds.push(q._id);
  }

  console.log('--- AUDIT COUNTS ---');
  console.log('Original Count:', docs.length);
  console.log('Placeholders:', placeholders);
  console.log('Invalid Options:', invalidOpts);
  console.log('Duplicates:', duplicates);
  console.log('Unverified:', unverified);
  console.log('Valid Unique Authentic PYQs to Keep (Active):', validIds.length);
  console.log('IDs to Deactivate:', idsToDeactivate.length);

  // Perform safe database update: deactivate non-valid records
  if (idsToDeactivate.length > 0) {
    const res = await Question.updateMany(
      { _id: { $in: idsToDeactivate } },
      { $set: { isActive: false, isPublished: false } }
    );
    console.log('Deactivated documents count in DB:', res.modifiedCount);
  }

  const finalActive = await Question.countDocuments({ subject: 'Biology', questionType: 'PYQ', isActive: true, isPublished: true });
  console.log('Final Active & Published Biology PYQ Count in DB:', finalActive);

  process.exit(0);
}

run();
