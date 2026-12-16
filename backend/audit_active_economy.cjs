const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const docs = await col.find({ subject: 'Economy', questionType: 'PYQ' }).toArray();
  const activeDocs = docs.filter(d => d.isActive === true && d.isPublished === true);
  console.log('Total Economy PYQ records in DB:', docs.length);
  console.log('Active & Published Economy PYQ records:', activeDocs.length);

  const map = {};
  activeDocs.forEach(d => {
    const textNorm = (d.questionText || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!map[textNorm]) {
      map[textNorm] = [];
    }
    map[textNorm].push({ id: d._id, year: d.examYear, qNo: d.questionNumber, text: d.questionText?.substring(0, 50) });
  });

  console.log('Unique normalized questions among active & published:', Object.keys(map).length);
  let idx = 1;
  for (const [k, arr] of Object.entries(map)) {
    console.log(`Group ${idx++} (Count: ${arr.length}):`);
    arr.forEach(item => console.log('   -', item));
  }

  await mongoose.disconnect();
}

run().catch(console.error);
