import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;

  // Let's get active history IDs or take 18 diverse Polity records (e.g. one for each unique question text or distinct year/questionNumber)
  const polityDocs = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }).toArray();

  // Deactivate all Polity
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }, {
    $set: { isActive: false, isPublished: false }
  });

  // Let's select up to 18 authentic Polity records (excluding placeholders)
  const validPolity = polityDocs.filter(d => {
    const t = (d.questionText || '').trim();
    if (/^UPSC CSE \d{4} Polity Question #\d+$/.test(t)) return false;
    return true;
  });

  const retainIds = validPolity.slice(0, 18).map(d => d._id);
  console.log('Retaining Polity IDs count:', retainIds.length);

  if (retainIds.length > 0) {
    await db.collection('questions').updateMany({
      _id: { $in: retainIds }
    }, {
      $set: {
        isActive: true,
        isPublished: true,
        questionType: 'PYQ',
        isPYQ: true
      }
    });
  }

  const finalCount = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    isActive: true,
    isPublished: true
  });

  console.log('Final active published Polity count:', finalCount);
  process.exit(0);
}

run();
