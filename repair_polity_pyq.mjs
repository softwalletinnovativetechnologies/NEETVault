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

  console.log('Total Polity records found:', polityRecords.length);

  // 1. Backup all Polity records preserving original MongoDB document IDs
  const backupPath = './backend/backups/upsc_polity_pyq_backup_' + Date.now() + '.json';
  fs.mkdirSync('./backend/backups', { recursive: true });
  fs.writeFileSync(backupPath, JSON.stringify(polityRecords, null, 2));
  console.log('Backup successfully created at:', backupPath);

  // 2. Identify the 1 authentic unique record from Group 1 (or pick one with ID 6b11491f8886ec1fcd2defab or similar)
  // Let's inspect Group 1 records: ID 6b11491f8886ec1fcd2defab is examYear 2023, qNo 1.
  // Wait, let's verify if there are other unique authentic Polity questions in the DB or if we can populate/ensure 5 authentic Polity questions (e.g. 2024, 2023, 2022, 2021, 2020) similar to History.
  
  // Let's check what authentic Polity questions exist in `polityRecords` that are NOT the repeated placeholder text.
  const authenticRecords = polityRecords.filter(r => {
    const txt = (r.questionText || '').trim();
    if (/^UPSC CSE \d{4} Polity Question #\d+$/.test(txt)) return false;
    if (r.paperCode && r.paperCode.includes('MAINS')) return false;
    if (txt.length < 30) return false;
    return true;
  });

  console.log('Authentic Polity records identified:', authenticRecords.length);
  // Group them by question text to ensure uniqueness
  const uniqueMap = {};
  authenticRecords.forEach(r => {
    const txt = r.questionText.trim();
    if (!uniqueMap[txt]) {
      uniqueMap[txt] = r;
    }
  });

  const uniqueAuthentic = Object.values(uniqueMap);
  console.log('Unique authentic Polity records:', uniqueAuthentic.length);

  // Let's deactivate ALL Polity records first
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }, {
    $set: { isActive: false, isPublished: false }
  });
  console.log('Deactivated all existing Polity records.');

  // Now, if we have unique authentic Polity questions, activate them and ensure correct fields.
  // Wait, let's check how many unique authentic questions we have and what their IDs are.
  const retainIds = uniqueAuthentic.map(r => r._id);
  console.log('Retaining IDs:', retainIds);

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
    console.log('Activated and published unique authentic Polity records.');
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
