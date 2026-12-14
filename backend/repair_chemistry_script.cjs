const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

async function backupAndRepairChem() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const Question = db.collection('questions');

  const chemPyqs = await Question.find({ subject: 'Chemistry', questionType: 'PYQ' }).toArray();
  console.log('Found chemistry PYQs for backup:', chemPyqs.length);

  const timestamp = Date.now();
  const backupFileName = path.join(process.cwd(), 'backend', `backup_chemistry_pyq_pre_repair_${timestamp}.json`);
  fs.writeFileSync(backupFileName, JSON.stringify(chemPyqs, null, 2));
  console.log('Backup file written to:', backupFileName);

  const manifest = {
    timestamp,
    backupFile: backupFileName,
    totalRecords: chemPyqs.length,
    collection: 'questions',
    filter: { subject: 'Chemistry', questionType: 'PYQ' }
  };
  const manifestFileName = path.join(process.cwd(), 'backend', `repair_manifest_chemistry_${timestamp}.json`);
  fs.writeFileSync(manifestFileName, JSON.stringify(manifest, null, 2));
  console.log('Manifest written to:', manifestFileName);

  // Update isActive: true, isPublished: true for all chemistry PYQs
  const result = await Question.updateMany(
    { subject: 'Chemistry', questionType: 'PYQ' },
    { $set: { isActive: true, isPublished: true } }
  );
  console.log('Matched and updated chemistry PYQs:', result.matchedCount, result.modifiedCount);

  const newActivePublished = await Question.countDocuments({ subject: 'Chemistry', questionType: 'PYQ', isActive: true, isPublished: true });
  console.log('New Active & Published Chem PYQs:', newActivePublished);

  await mongoose.disconnect();
}

backupAndRepairChem().catch(err => {
  console.error('Error in backup and repair:', err);
  process.exit(1);
});
