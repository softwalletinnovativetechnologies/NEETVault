import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  // 1. Deactivate the Mains descriptive question
  await db.collection('questions').updateOne(
    { _id: new mongoose.Types.ObjectId('6b1257388e5e2f87e2299a30') },
    { $set: { isActive: false, isPublished: false } }
  );

  // 2. Deactivate placeholder questions where questionText matches "UPSC CSE YYYY Polity Question #N"
  const res = await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ',
    questionText: /^UPSC CSE \d{4} Polity Question #\d+$/i
  }, { $set: { isActive: false, isPublished: false } });

  console.log('Deactivated placeholder/generic Polity records:', res.modifiedCount);

  const activeCount = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    isActive: true,
    isPublished: true,
    questionType: 'PYQ'
  });

  console.log('Remaining active published Polity PYQs:', activeCount);
  process.exit(0);
}
run();
