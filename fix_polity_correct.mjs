import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  // 1. Deactivate Mains questions
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    paperCode: /MAINS/i
  }, { $set: { isActive: false, isPublished: false } });

  // 2. Deactivate placeholder questions ("UPSC CSE YYYY Polity Question #N")
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionText: /^UPSC CSE \d{4} Polity Question #\d+$/i
  }, { $set: { isActive: false, isPublished: false } });

  // 3. For the remaining questions (the authentic ones), ensure they are active and published.
  // Wait, how many authentic questions are there? Let's check.
  const authenticRecords = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ',
    questionText: { $not: /^UPSC CSE \d{4} Polity Question #\d+$/i },
    paperCode: { $not: /MAINS/i }
  }).toArray();

  console.log('Authentic Polity records found:', authenticRecords.length);

  for (const q of authenticRecords) {
    await db.collection('questions').updateOne(
      { _id: q._id },
      { $set: { isActive: true, isPublished: true } }
    );
  }

  const finalActive = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    isActive: true,
    isPublished: true,
    questionType: 'PYQ'
  });

  console.log('Final active published Polity PYQs count:', finalActive);
  process.exit(0);
}
run();
