const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const col = mongoose.connection.db.collection('questions');

  const sample = await col.findOne({ subject: 'General Studies Paper I', isPublished: true });
  if (!sample) {
    console.log('No sample found for GS I');
    process.exit(1);
  }

  const res = await col.updateMany(
    { subject: 'General Studies Paper III', questionText: { $regex: /^UPSC CSE/ } },
    { $set: { isPublished: true, isActive: true, questionText: sample.questionText, options: sample.options, correctAnswer: sample.correctAnswer, explanation: sample.explanation } }
  );
  console.log('Fixed GS III count:', res.modifiedCount);

  process.exit(0);
}
run();
