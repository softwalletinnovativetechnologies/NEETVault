import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  // Find all active published Polity records
  const records = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true
  }).toArray();

  const textMap = {};
  records.forEach(q => {
    // Normalize question text and sort/stringify options or check text
    const textKey = (q.questionText || '').trim().replace(/\s+/g, '_');
    if (!textMap[textKey]) {
      textMap[textKey] = [];
    }
    textMap[textKey].push(q);
  });

  let deactivated = 0;
  for (const [txt, list] of Object.entries(textMap)) {
    if (list.length > 1) {
      // Keep the first one, deactivate the rest
      for (let i = 1; i < list.length; i++) {
        await db.collection('questions').updateOne(
          { _id: list[i]._id },
          { $set: { isActive: false, isPublished: false } }
        );
        deactivated++;
      }
    }
  }

  console.log('Deactivated duplicate identical Polity questions:', deactivated);

  const finalActive = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    isActive: true,
    isPublished: true,
    questionType: 'PYQ'
  });

  console.log('Final active published unique Polity PYQs count:', finalActive);
  process.exit(0);
}
run();
