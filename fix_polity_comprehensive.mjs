import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  // 1. Deactivate any Mains questions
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

  // 3. Ensure authentic non-placeholder Polity questions are active and published
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionText: { $not: /^UPSC CSE \d{4} Polity Question #\d+$/i },
    paperCode: /PRELIMS/i
  }, { $set: { isActive: true, isPublished: true } });

  const activeCount = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    isActive: true,
    isPublished: true,
    questionType: 'PYQ'
  });

  console.log('Final active published Polity PYQs count:', activeCount);
  process.exit(0);
}
run();
