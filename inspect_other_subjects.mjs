import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const subjects = ['History', 'Geography', 'Economy', 'Environment', 'Polity'];
  for (const s of subjects) {
    const count = await db.collection('questions').countDocuments({
      examCode: 'UPSC_CSE',
      subject: s,
      questionType: 'PYQ',
      isActive: true,
      isPublished: true
    });
    console.log(`Subject ${s}: ${count} active published PYQs`);
  }

  process.exit(0);
}
run();
