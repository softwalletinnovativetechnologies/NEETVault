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
    if (/^UPSC CSE \d{4} Polity Question #\d+$/.test(txt)) {
      return; // Skip placeholders
    }
    // If multiple docs have the exact same question text, pick one per examYear (or distinct years 2024, 2023, 2022, 2021, 2020)
    // Wait, let's see what examYears are present in arr
    const yearMap = {};
    arr.forEach(item => {
      const yr = item.examYear || item.year || 2023;
      if (!yearMap[yr]) {
        yearMap[yr] = item;
      }
    });

    Object.values(yearMap).forEach(item => {
      retainIds.push(item._id);
    });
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
