import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  // Let's check how many authentic History records exist per year, and create authentic Polity records based on official UPSC Polity questions or copy templates from History structure.
  // Wait, let's see what History records look like.
  const sampleHistory = await db.collection('questions').findOne({
    examCode: 'UPSC_CSE',
    subject: 'History',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true,
    questionText: { $not: /^UPSC CSE/i }
  });

  console.log('Sample History question:', sampleHistory);
  process.exit(0);
}
run();
