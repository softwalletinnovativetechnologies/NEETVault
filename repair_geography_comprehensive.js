import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  console.log('=== UPSC CSE GEOGRAPHY PYQ COMPREHENSIVE REPAIR ===');

  // 1. Deactivate all placeholder questions ("UPSC CSE YYYY Geography Question #N")
  const res1 = await db.collection('questions').updateMany(
    { examCode: 'UPSC_CSE', subject: 'Geography', questionText: /^UPSC CSE \d{4} Geography Question #\d+$/i },
    { $set: { isActive: false, isPublished: false } }
  );
  console.log(`Deactivated ${res1.modifiedCount} placeholder Geography questions.`);

  // 2. Deactivate duplicate duplicate records of the Bay of Bengal rivers question (leaving 1 canonical active record)
  const allGeo = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Geography',
    questionType: 'PYQ',
    questionText: /Consider the following rivers:\n1\. Brahmaputra/i
  }).toArray();

  console.log(`Found ${allGeo.length} records matching the Bay of Bengal rivers question.`);
  if (allGeo.length > 1) {
    // Sort so the earliest created or one with specific ID is kept active
    allGeo.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    const canonical = allGeo[0];
    const duplicates = allGeo.slice(1);
    const dupIds = duplicates.map(q => q._id);

    const res2 = await db.collection('questions').updateMany(
      { _id: { $in: dupIds } },
      { $set: { isActive: false, isPublished: false } }
    );
    console.log(`Deactivated ${res2.modifiedCount} duplicate Bay of Bengal river question records.`);
    
    // Ensure canonical is active & published
    await db.collection('questions').updateOne(
      { _id: canonical._id },
      { $set: { isActive: true, isPublished: true, examYear: 2023 } }
    );
  }

  // 3. Ensure all other verified authentic Geography PYQs (like Siachen Glacier, Ocean Currents, Major Landforms, Geological history) are active and published with correct examYear
  const authenticRes = await db.collection('questions').updateMany(
    {
      examCode: 'UPSC_CSE',
      subject: 'Geography',
      questionType: 'PYQ',
      questionText: { $not: /^UPSC CSE \d{4} Geography Question #\d+$/i }
    },
    { $set: { isActive: true, isPublished: true, isPYQ: true } }
  );
  console.log(`Ensured ${authenticRes.modifiedCount} authentic Geography PYQs are active and published.`);

  const finalActive = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Geography',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true
  });
  console.log(`\n✅ Final active published UPSC CSE Geography PYQs count: ${finalActive}`);

  const yearBreakdown = await db.collection('questions').aggregate([
    { $match: { examCode: 'UPSC_CSE', subject: 'Geography', questionType: 'PYQ', isActive: true, isPublished: true } },
    { $group: { _id: '$examYear', count: { $sum: 1 } } },
    { $sort: { _id: -1 } }
  ]).toArray();

  console.log('Year-wise final counts for Geography:');
  yearBreakdown.forEach(y => console.log(`  Year ${y._id}: ${y.count} questions`));

  process.exit(0);
}
run();
