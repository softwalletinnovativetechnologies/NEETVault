import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  // Let's check if there are other questions in questions collection where subject is Polity or similar
  const count = await db.collection('questions').countDocuments({ subject: /Polity/i });
  console.log('Total questions with Polity subject:', count);

  process.exit(0);
}
run();
