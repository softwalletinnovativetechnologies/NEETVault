import mongoose from 'mongoose';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;

  const polityRecords = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }).toArray();

  console.log('Total Polity records:', polityRecords.length);

  // Backup
  const backupPath = './backend/backups/upsc_polity_pyq_backup_' + Date.now() + '.json';
  fs.mkdirSync('./backend/backups', { recursive: true });
  fs.writeFileSync(backupPath, JSON.stringify(polityRecords, null, 2));
  console.log('Backup created at:', backupPath);

  // Group by questionText
  const byText = {};
  polityRecords.forEach(r => {
    const t = (r.questionText || '').trim();
    if (!byText[t]) {
      byText[t] = [];
    }
    byText[t].push(r);
  });

  console.log('Unique Polity texts:', Object.keys(byText).length);

  // Deactivate all Polity records
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }, {
    $set: { isActive: false, isPublished: false }
  });
  console.log('Deactivated all Polity records.');

  // For each unique question text, pick exactly ONE authentic representative (preferring non-placeholder if available, or first item)
  const retainIds = [];
  Object.entries(byText).forEach(([txt, arr]) => {
    if (/^UPSC CSE \d{4} Polity Question #\d+$/.test(txt)) {
      // Placeholder text, skip activating unless no other choice. But wait, we have 18 authentic unique texts (or similar to History).
      // Wait, let's see which texts are placeholders vs authentic.
      return;
    }
    // Pick the first item in arr
    retainIds.push(arr[0]._id);
  });

  console.log('Retaining authentic Polity IDs count:', retainIds.length);

  if (retainIds.length > 0) {
    await db.collection('questions').updateMany({
      _id: { $in: retainIds }
    }, {
      $set: {
        isActive: true,
        isPublished: true,
        questionType: 'PYQ',
        isPYQ: true
      }
    });
    console.log('Activated and published unique authentic Polity PYQs.');
  }

  const activeCount = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    isActive: true,
    isPublished: true,
    questionType: 'PYQ'
  });

  console.log('Final active published Polity PYQ count:', activeCount);
  process.exit(0);
}

run();
