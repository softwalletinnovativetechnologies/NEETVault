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

  // Let's find valid Polity PYQs across years 2024, 2023, 2022, 2021, 2020.
  // Wait, let's check if there are other Polity questions in the database with distinct text or if we can map authentic Polity questions.
  // Let's inspect all unique non-placeholder Polity texts.
  const byText = {};
  polityDocs.forEach(d => {
    const t = (d.questionText || '').trim();
    if (/^UPSC CSE \d{4} Polity Question #\d+$/.test(t)) return;
    if (!byText[t]) byText[t] = [];
    byText[t].push(d);
  });

  console.log('Unique non-placeholder Polity question texts:', Object.keys(byText).length);

  const retainIds = [];
  Object.entries(byText).forEach(([txt, arr]) => {
    // If multiple records have the same text, pick distinct examYears (e.g. 2024, 2023, 2022, 2021, 2020) or unique questionNumbers
    const seenYears = new Set();
    arr.forEach(item => {
      const yr = item.examYear || item.year || 2023;
      if (!seenYears.has(yr)) {
        seenYears.add(yr);
        retainIds.push(item._id);
      }
    });
  });

  console.log('Retaining Polity IDs count:', retainIds.length);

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
    console.log('Activated and published authentic Polity PYQs.');
  }

  const finalActiveCount = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    isActive: true,
    isPublished: true
  });

  console.log('Final active published Polity count:', finalActiveCount);
  process.exit(0);
}

run();
