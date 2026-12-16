const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const upscExamId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  const records = await db.collection('questions').find({
    $or: [
      { exam: upscExamId },
      { examCode: 'UPSC_CSE' }
    ]
  }).toArray();

  console.log(`Total UPSC CSE records in DB: ${records.length}`);
  const bySubject = {};
  for (const q of records) {
    const sub = (typeof q.subject === 'object' && q.subject !== null ? q.subject.name : q.subject) || 'Unspecified';
    bySubject[sub] = (bySubject[sub] || 0) + 1;
  }
  console.log('Breakdown by subject:', bySubject);

  await mongoose.disconnect();
}

run().catch(err => { console.error(err); process.exit(1); });
