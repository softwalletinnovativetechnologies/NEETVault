const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const activeEco = await col.find({
    subject: 'Economy',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true,
  }).toArray();

  console.log('Active Economy PYQs count:', activeEco.length);
  activeEco.forEach((q, idx) => {
    console.log(
      `Q${idx + 1}: [Year: ${q.examYear}] ${(q.questionText || '').substring(0, 70)}... Options: ${q.options?.length} Answer: ${q.correctAnswer}`
    );
  });

  process.exit(0);
}

run();
