const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const ecoDocs = await col.find({
    subject: 'Economy',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true,
  }).toArray();

  const upscExamId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  for (const doc of ecoDocs) {
    if (!doc.exam || doc.exam.toString() !== upscExamId.toString()) {
      await col.updateOne({ _id: doc._id }, { $set: { exam: upscExamId } });
      console.log('Updated exam reference for doc:', doc._id);
    }
  }

  const apiCount = await col.countDocuments({
    subject: 'Economy',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true,
    exam: upscExamId,
  });
  console.log('New API returned count:', apiCount);

  process.exit(0);
}

run();
