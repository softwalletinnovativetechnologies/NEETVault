import mongoose from 'mongoose';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;

  const polityDocs = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }).toArray();

  console.log('Total Polity records:', polityDocs.length);

  // Backup
  const backupPath = './backend/backups/upsc_polity_pyq_backup_' + Date.now() + '.json';
  fs.mkdirSync('./backend/backups', { recursive: true });
  fs.writeFileSync(backupPath, JSON.stringify(polityDocs, null, 2));
  console.log('Backup created at:', backupPath);

  // Deactivate all Polity records first
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }, {
    $set: { isActive: false, isPublished: false }
  });
  console.log('Deactivated all Polity records.');

  // Group by questionText
  const byText = {};
  polityDocs.forEach(d => {
    const t = (d.questionText || '').trim();
    if (!byText[t]) {
      byText[t] = [];
    }
    byText[t].push(d);
  });

  const retainIds = [];
  Object.entries(byText).forEach(([txt, arr]) => {
    // If it's a placeholder like "UPSC CSE 2024 Polity Question #1", skip activating
    if (/^UPSC CSE \d{4} Polity Question #\d+$/.test(txt)) {
      return;
    }
    // If it's the repeated Fundamental Rights question (76 records), retain ONLY ONE authentic instance (e.g. arr[0] or arr.find(x => x.examYear === 2023) || arr[0])
    if (arr.length > 1) {
      const best = arr.find(x => x.examYear === 2023 && x.questionNumber === 1) || arr[0];
      retainIds.push(best._id);
    } else {
      retainIds.push(arr[0]._id);
    }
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

  const finalActiveCount = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    isActive: true,
    isPublished: true,
    questionType: 'PYQ'
  });

  console.log('Final active published Polity PYQ count:', finalActiveCount);
  process.exit(0);
}

run();
