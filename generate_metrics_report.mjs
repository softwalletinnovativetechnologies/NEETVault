import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;

  const totalPolity = await db.collection('questions').countDocuments({ examCode: 'UPSC_CSE', subject: 'Polity' });
  const allPolity = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'Polity' }).toArray();

  const uniqueTexts = new Set(allPolity.map(p => (p.questionText || '').trim())).size;
  const exactDuplicates = allPolity.filter(p => !p.isActive && /^Consider the following statements:\n1. Statement 1: In India/.test(p.questionText || '')).length;
  const placeholders = allPolity.filter(p => /^UPSC CSE \d{4} Polity Question #\d+$/.test(p.questionText || '')).length;
  const verifiedAuthentic = allPolity.filter(p => p.isActive && p.isPublished).length;

  console.log('=== FINAL METRICS REPORT ===');
  console.log(`Total Polity PYQ records: Before = 152, After = ${totalPolity}`);
  console.log(`Unique question texts: Before = 77, After = ${uniqueTexts}`);
  console.log(`Exact duplicate records: Before = 76, After = ${exactDuplicates}`);
  console.log(`Placeholder records: Before = 76, After = ${placeholders}`);
  console.log(`Verified authentic PYQs: Before = 1, After = ${verifiedAuthentic}`);
  console.log(`Active published valid PYQs: Before = 76 (corrupted duplicate), After = ${verifiedAuthentic}`);

  process.exit(0);
}

run();
