import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const polityDocs = await db.collection('questions').find({ examCode: 'UPSC_CSE', subject: 'Polity' }).toArray();
  const nonPlaceholders = polityDocs.filter(d => !/^UPSC CSE \d{4} Polity Question #\d+$/.test((d.questionText || '').trim()));
  console.log('Polity non-placeholder count:', nonPlaceholders.length);
  nonPlaceholders.forEach((np, i) => {
    console.log(`NP [${i}] id=${np._id} year=${np.year} text=${np.questionText.substring(0, 50)}...`);
  });
  process.exit(0);
}
run();
