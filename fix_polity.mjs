import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  // 1. Deactivate the Mains descriptive question (`6b1257388e5e2f87e2299a30`)
  const mainsRes = await db.collection('questions').updateOne(
    { _id: new mongoose.Types.ObjectId('6b1257388e5e2f87e2299a30') },
    { $set: { isActive: false, isPublished: false } }
  );
  console.log('Deactivated Mains question:', mainsRes.modifiedCount);

  // 2. Handle duplicates: We want to keep exactly ONE authentic question per distinct question text (or keep the oldest/first created or specific legitimate ID like 6b11491f8886ec1fcd2defab or others).
  // Let's find all active Polity PYQs.
  const records = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ',
    isActive: true
  }).toArray();

  const textMap = {};
  records.forEach(q => {
    const t = (q.questionText || '').trim();
    if (!textMap[t]) textMap[t] = [];
    textMap[t].push(q);
  });

  let deactivatedCount = 0;
  for (const [txt, list] of Object.entries(textMap)) {
    if (list.length > 1) {
      // Sort by creation time or ID (oldest first or keep one with proper year/number)
      // Let's keep the one whose ID is 6b11491f8886ec1fcd2defab if present, or the first one in the list.
      let keep = list.find(q => q._id.toString() === '6b11491f8886ec1fcd2defab');
      if (!keep) {
        keep = list[0];
      }
      
      for (const q of list) {
        if (q._id.toString() !== keep._id.toString()) {
          await db.collection('questions').updateOne(
            { _id: q._id },
            { $set: { isActive: false, isPublished: false } }
          );
          deactivatedCount++;
        }
      }
    }
  }

  console.log('Deactivated duplicate Polity records:', deactivatedCount);

  // Final count check
  const finalActive = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    isActive: true,
    isPublished: true,
    questionType: 'PYQ'
  });
  console.log('Final active published Polity PYQs count:', finalActive);

  process.exit(0);
}

run();
