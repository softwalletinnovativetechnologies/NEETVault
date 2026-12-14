const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');
  const ecoAll = await col.find({ subject: { $regex: /economy/i } }).toArray();
  console.log('Total Economy records in DB:', ecoAll.length);
  
  const map = {};
  ecoAll.forEach(q => {
    const text = (q.questionText || q.question || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!map[text]) {
      map[text] = [];
    }
    map[text].push({ id: q._id, year: q.examYear, exam: q.exam, active: q.isActive, published: q.isPublished });
  });

  let uniqueCount = 0;
  let duplicateRecordsCount = 0;
  for (const [t, items] of Object.entries(map)) {
    uniqueCount++;
    if (items.length > 1) {
      duplicateRecordsCount += (items.length - 1);
      console.log(`\n--- Question (Count: ${items.length}): "${t.substring(0, 90)}..."`);
      items.forEach(i => console.log(`   ID: ${i.id}, Year: ${i.year}, Exam: ${i.exam}, Active: ${i.active}`));
    }
  }

  console.log('\n--- AUDIT SUMMARY ---');
  console.log('Total Economy records in DB:', ecoAll.length);
  console.log('Unique Economy questions:', uniqueCount);
  console.log('Duplicate records identified:', duplicateRecordsCount);
  
  process.exit(0);
}

run();
