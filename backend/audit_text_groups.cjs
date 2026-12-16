const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const docs = await col.find({ subject: 'Economy', questionType: 'PYQ', isActive: true, isPublished: true }).toArray();
  const textMap = {};
  docs.forEach(d => {
    const txt = (d.questionText || '').trim();
    if (!textMap[txt]) {
      textMap[txt] = [];
    }
    textMap[txt].push({ id: d._id, year: d.examYear, qNo: d.questionNumber });
  });

  console.log('Unique distinct question texts among active Economy PYQs:', Object.keys(textMap).length);
  let idx = 1;
  for (const [txt, arr] of Object.entries(textMap)) {
    console.log(`\nText Group ${idx++} (Count: ${arr.length}):`);
    console.log('   Text preview:', txt.substring(0, 80) + '...');
    arr.forEach(item => console.log(`      - ID: ${item.id}, Year: ${item.year}, QNo: ${item.qNo}`));
  }

  await mongoose.disconnect();
}

run().catch(console.error);
