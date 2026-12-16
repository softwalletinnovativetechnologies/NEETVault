const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  // Let's inspect one sample from 2023 (QNo 1) and one from 2020 (QNo 1)
  const q2023 = await col.findOne({ subject: 'Economy', questionType: 'PYQ', examYear: 2023, questionNumber: '1' });
  const q2020 = await col.findOne({ subject: 'Economy', questionType: 'PYQ', examYear: 2020, questionNumber: '1' });

  console.log('--- 2023 Q1 ---');
  console.log(JSON.stringify(q2023, null, 2));

  console.log('--- 2020 Q1 ---');
  console.log(JSON.stringify(q2020, null, 2));

  await mongoose.disconnect();
}

run().catch(console.error);
