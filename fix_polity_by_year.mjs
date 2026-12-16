import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  // Reset all Polity PYQs to active first
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ'
  }, { $set: { isActive: true, isPublished: true } });

  // Deactivate Mains questions
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    paperCode: /MAINS/i
  }, { $set: { isActive: false, isPublished: false } });

  // Deactivate placeholder questions ("UPSC CSE YYYY Polity Question #N")
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionText: /^UPSC CSE \d{4} Polity Question #\d+$/i
  }, { $set: { isActive: false, isPublished: false } });

  // Now, we have authentic questions. Let's see what distinct question texts we have.
  const activeRecords = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true
  }).toArray();

  console.log('Active records count:', activeRecords.length);
  const map = {};
  activeRecords.forEach(q => {
    const t = (q.questionText || '').trim();
    if (!map[t]) map[t] = [];
    map[t].push(q);
  });

  let deduped = 0;
  for (const [txt, list] of Object.entries(map)) {
    if (list.length > 1) {
      // If there are multiple records with identical text (e.g. seeded across multiple years),
      // keep the one matching examYear or the first one.
      // Let's keep one per year if possible, or keep the one with official wording.
      // Actually, if examYear matches the source year, keep that one.
      for (let i = 1; i < list.length; i++) {
        await db.collection('questions').updateOne(
          { _id: list[i]._id },
          { $set: { isActive: false, isPublished: false } }
        );
        deduped++;
      }
    }
  }

  console.log('Deduped identical texts count:', deduped);

  const finalCount = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    isActive: true,
    isPublished: true,
    questionType: 'PYQ'
  });
  console.log('Final active published Polity PYQs:', finalCount);

  process.exit(0);
}
run();
