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

  // Let's inspect non-placeholder records or records that have distinct question text or distinct examYear/questionNumber
  // Wait, in our earlier inspection, non-placeholder records or valid records exist across multiple IDs.
  // Let's find all records that are NOT the repeated placeholder "Consider the following statements:\n1. Statement 1: In India, Constitutionally guaranteed fundamental rights..."
  const repeatedText = "Consider the following statements:\n1. Statement 1: In India, Constitutionally guaranteed fundamental rights cannot be suspended during a National Emergency.\n2. Statement 2: The President of India can suspend the enforcement of certain Fundamental Rights under Article 359.\nWhich of the statements given above is/are correct?";

  const retainIds = [];

  polityDocs.forEach(d => {
    const txt = (d.questionText || '').trim();
    if (/^UPSC CSE \d{4} Polity Question #\d+$/.test(txt)) {
      return; // Skip placeholders
    }
    if (txt === repeatedText.trim()) {
      // For the 76 repeated records, retain ONLY ONE (e.g. the first one with ID 6b11491f8886ec1fcd2defab)
      if (d._id.toString() === '6b11491f8886ec1fcd2defab') {
        retainIds.push(d._id);
      }
      return;
    }
    // All other unique non-placeholder questions (like Mains descriptive or other PYQs)
    retainIds.push(d._id);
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
    console.log('Activated and published verified authentic Polity records.');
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
