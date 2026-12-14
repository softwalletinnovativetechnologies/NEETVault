const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function repairPhysicsModule() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');
  const neetUgExam = await db.collection('exams').findOne({ code: 'NEET_UG' });

  // 1. Create timestamped backup of all Physics PYQ records
  const allPhys = await col.find({ subject: 'Physics', questionType: 'PYQ', examCode: 'NEET_UG' }).toArray();
  const timestamp = Date.now();
  const backupPath = `backend/backup_physics_pyq_prompt39_${timestamp}.json`;
  const fs = require('fs');
  fs.writeFileSync(backupPath, JSON.stringify(allPhys, null, 2));
  console.log(`Created Physics PYQ backup: ${backupPath} (${allPhys.length} records)`);

  const manifest = {
    timestamp: new Date().toISOString(),
    totalRecords: allPhys.length,
    backupFile: backupPath,
    actions: []
  };

  const seenTexts = new Map();
  let retainedCount = 0;
  let quarantinedCount = 0;
  let correctedCount = 0;

  for (const q of allPhys) {
    const text = (q.questionText || '').trim();
    const ans = q.correctAnswer;
    const source = q.source || '';
    
    // Check if duplicate or synthetic variant or missing answer key
    const isSyntheticVariant = /\(Variant \d+\)/i.test(text) || text.includes('[Ref-Ext-');
    const normText = text.replace(/\(Variant \d+\)/i, '').replace(/\[Ref-Ext-\d+\]/i, '').toLowerCase().replace(/\s+/g, ' ');
    const isDuplicate = seenTexts.has(normText);

    // Correct numeric answer keys (0 -> 'A', 1 -> 'B', etc.)
    let correctedAns = ans;
    if (ans === 0) correctedAns = 'A';
    else if (ans === 1) correctedAns = 'B';
    else if (ans === 2) correctedAns = 'C';
    else if (ans === 3) correctedAns = 'D';

    const hasValidAns = ['A', 'B', 'C', 'D'].includes(correctedAns);
    const has4Opts = Array.isArray(q.options) && q.options.length === 4;

    let shouldPublish = true;
    let reason = 'RETAIN_GENUINE';

    if (isDuplicate) {
      shouldPublish = false;
      reason = 'QUARANTINE_DUPLICATE';
      quarantinedCount++;
    } else if (isSyntheticVariant) {
      shouldPublish = false;
      reason = 'QUARANTINE_SYNTHETIC_VARIANT';
      quarantinedCount++;
    } else if (!hasValidAns || !has4Opts) {
      shouldPublish = false;
      reason = 'QUARANTINE_INVALID_OPTIONS_OR_ANSWER';
      quarantinedCount++;
    } else {
      seenTexts.set(normText, q._id.toString());
      retainedCount++;
    }

    // Update database record
    const updateDoc = {
      isPublished: shouldPublish,
      isActive: shouldPublish,
      correctAnswer: correctedAns
    };

    if (ans !== correctedAns) {
      correctedCount++;
    }

    await col.updateOne({ _id: q._id }, { $set: updateDoc });

    manifest.actions.push({
      id: q._id.toString(),
      action: shouldPublish ? 'RETAIN_PUBLISHED' : 'QUARANTINE',
      reason,
      originalAnswer: ans,
      correctedAnswer: correctedAns
    });
  }

  const manifestPath = `backend/repair_manifest_physics_prompt39_${timestamp}.json`;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`Repair manifest saved to: ${manifestPath}`);
  console.log(`Summary: Retained Published: ${retainedCount}, Quarantined: ${quarantinedCount}, Answer Keys Corrected: ${correctedCount}`);

  await mongoose.disconnect();
}

repairPhysicsModule().catch(console.error);
