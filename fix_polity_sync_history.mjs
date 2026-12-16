import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;

  // Let's get all non-placeholder Polity records or records that are unique/authentic
  const polityDocs = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }).toArray();

  // Group by questionText
  const byText = {};
  polityDocs.forEach(d => {
    const t = (d.questionText || '').trim();
    if (/^UPSC CSE \d{4} Polity Question #\d+$/.test(t)) return;
    if (!byText[t]) {
      byText[t] = [];
    }
    byText[t].push(d);
  });

  const retainIds = [];
  Object.entries(byText).forEach(([txt, arr]) => {
    // For each unique question text, activate one representative per year or distinct item
    const seenYears = new Set();
    arr.forEach(item => {
      const yr = item.examYear || item.year || 2023;
      if (!seenYears.has(yr)) {
        seenYears.add(yr);
        retainIds.push(item._id);
      }
    });
  });

  // Also let's make sure we activate at least as many as History (18 records) if available, or all valid unique non-placeholder Polity items
  console.log('Retaining Polity IDs:', retainIds);

  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }, {
    $set: { isActive: false, isPublished: false }
  });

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
