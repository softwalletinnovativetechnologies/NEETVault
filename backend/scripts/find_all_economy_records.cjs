const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const records = await db.collection('questions').find({
    $or: [
      { subject: { $regex: /economy/i } },
      { 'subject.name': { $regex: /economy/i } },
      { topic: { $regex: /economy/i } },
      { chapter: { $regex: /economy/i } }
    ]
  }).toArray();

  console.log(`Total records matching economy across entire DB: ${records.length}`);
  let activePub = 0;
  let dummies = 0;
  let duplicates = 0;
  let genuine = [];
  const textMap = new Map();

  for (const q of records) {
    if (q.isActive && q.isPublished) activePub++;
    const t = (q.questionText || q.text || '').trim();
    const isDummy = /question\s*#\s*\d+/i.test(t) || /upsc\s*cse\s*20\d\d\s*(geography|polity|history|environment|economy|general studies)/i.test(t) || !t || t.length < 15;
    if (isDummy) { dummies++; continue; }

    const norm = t.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!norm) continue;

    if (textMap.has(norm)) {
      duplicates++;
    } else {
      textMap.set(norm, q);
      genuine.push(q);
    }
  }

  console.log({
    activePub,
    dummies,
    duplicates,
    genuine: genuine.length
  });

  await mongoose.disconnect();
}

run().catch(err => { console.error(err); process.exit(1); });
