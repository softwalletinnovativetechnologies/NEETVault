const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  // Let's keep 2023 Q1 (ID: 6b164fc4041a3eb1d52dfba3) and deactivate the rest of the 59 identical docs
  const targetIdStr = '6b164fc4041a3eb1d52dfba3';
  const targetId = new mongoose.Types.ObjectId(targetIdStr);

  const allIdentical = await col.find({
    subject: 'Economy',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true,
    _id: { $ne: targetId }
  }).toArray();

  let deactivatedCount = 0;
  for (const doc of allIdentical) {
    // Check if question text matches the RBI/MPC text
    const cleanText = (doc.questionText || '').replace(/\[Exam Year:\s*\d+\]/g, '').trim();
    if (cleanText.includes('Reserve Bank of India (RBI)') && cleanText.includes('Monetary Policy Committee')) {
      await col.updateOne({ _id: doc._id }, { $set: { isActive: false, isPublished: false } });
      deactivatedCount++;
    }
  }

  console.log(`Deactivated ${deactivatedCount} contaminated duplicate RBI/MPC records.`);

  const finalActiveCount = await col.countDocuments({ subject: 'Economy', questionType: 'PYQ', isActive: true, isPublished: true });
  console.log('Final active & published Economy PYQ count:', finalActiveCount);

  // Print breakdown of remaining active questions
  const remaining = await col.find({ subject: 'Economy', questionType: 'PYQ', isActive: true, isPublished: true }).toArray();
  remaining.forEach((d, i) => {
    console.log(`[${i+1}] ID: ${d._id} | Year: ${d.examYear} | QNo: ${d.questionNumber} | Source: ${d.source} | Text: ${d.questionText?.substring(0, 60)}...`);
  });

  await mongoose.disconnect();
}

run().catch(console.error);
