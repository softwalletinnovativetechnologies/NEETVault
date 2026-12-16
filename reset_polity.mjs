import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ'
  }, { $set: { isActive: true, isPublished: true } });

  console.log('Reset all Polity PYQs to active.');
  process.exit(0);
}
run();
