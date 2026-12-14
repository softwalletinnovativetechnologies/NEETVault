const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });
const fs = require('fs');

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const allChem = await questions.find({ examCode: 'NEET_UG', subject: 'Chemistry', isPYQ: true }).toArray();
  
  // Create timestamped backup
  const backupTimestamp = Date.now();
  const backupFilename = `backend/backup_chemistry_pyq_audit_${backupTimestamp}.json`;
  fs.writeFileSync(backupFilename, JSON.stringify(allChem, null, 2));
  console.log(`Created chemistry backup: ${backupFilename}`);

  let validIds = [];
  let quarantinedIds = [];
  let manifest = {
    timestamp: new Date().toISOString(),
    totalInspected: allChem.length,
    actions: []
  };

  for (const q of allChem) {
    const text = q.questionText || '';
    const opts = q.options || [];
    const isPlaceholder = /NEET UG Conceptual Question|Advanced Option|Fundamental chemical process|mathematical expression|reaction sequence|Physical Chemistry\?|Inorganic Chemistry\?|Organic Chemistry\?|NEET Unique Mock Question/i.test(text);
    const isJee = /JEE|Advanced|Mathematics/i.test(q.paperCode || '') || /JEE/i.test(q.source || '');
    const isGenericOpts = opts.some(o => /Option [A-D]/i.test(o.text || ''));

    const isGenuine = !isPlaceholder && !isJee && !isGenericOpts && opts.length === 4 && ['A','B','C','D'].includes(q.correctAnswer);

    if (isGenuine) {
      validIds.push(q._id);
      manifest.actions.push({ id: q._id, action: 'RETAIN_PUBLISHED', reason: 'Verified genuine NEET Chemistry PYQ' });
    } else {
      quarantinedIds.push(q._id);
      manifest.actions.push({ id: q._id, action: 'QUARANTINE_INACTIVE', reason: isPlaceholder ? 'Synthetic/Placeholder' : (isJee ? 'JEE Contamination' : (isGenericOpts ? 'Generic Option Placeholders' : 'Malformed Options/Answers')) });
    }
  }

  // Update DB: Set valid to active and published; quarantined to inactive and unpublished
  await questions.updateMany(
    { _id: { $in: validIds } },
    { $set: { isActive: true, isPublished: true } }
  );

  await questions.updateMany(
    { _id: { $in: quarantinedIds } },
    { $set: { isActive: false, isPublished: false } }
  );

  const manifestFilename = `backend/repair_manifest_chemistry_${backupTimestamp}.json`;
  fs.writeFileSync(manifestFilename, JSON.stringify(manifest, null, 2));
  console.log(`Created repair manifest: ${manifestFilename}`);

  const finalActive = await questions.countDocuments({ examCode: 'NEET_UG', subject: 'Chemistry', isPYQ: true, isActive: true, isPublished: true });
  console.log('Final active published Chemistry PYQ count:', finalActive);

  await mongoose.disconnect();
})();
