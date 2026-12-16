import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  console.log('=== FIXING GEOGRAPHY DUPLICATE RIVERS QUESTION ===');

  // Find all records with that specific rivers question text
  const docs = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Geography',
    questionType: 'PYQ',
    questionText: /Consider the following rivers:\n1\. Brahmaputra/i
  }).toArray();

  console.log(`Found ${docs.length} records with rivers question text.`);

  // Keep the first one active/published (or the one from 2023), deactivate the rest
  let canonical = docs.find(q => q._id.toString() === '6b11491f8886ec1fcd2defaf') || docs[0];
  const duplicates = docs.filter(q => q._id.toString() !== canonical._id.toString());
  const dupIds = duplicates.map(q => q._id);

  if (dupIds.length > 0) {
    const res = await db.collection('questions').updateMany(
      { _id: { $in: dupIds } },
      { $set: { isActive: false, isPublished: false } }
    );
    console.log(`Deactivated ${res.modifiedCount} duplicate records of the rivers question.`);
  }

  // Ensure canonical is active, published, and correct year 2023
  await db.collection('questions').updateOne(
    { _id: canonical._id },
    { $set: { isActive: true, isPublished: true, examYear: 2023, questionNumber: 5 } }
  );

  const finalActive = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Geography',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true
  });
  console.log(`\n✅ Final active published Geography PYQs: ${finalActive}`);

  process.exit(0);
}
run();
