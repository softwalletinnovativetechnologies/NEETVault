const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  
  const allGeo = await db.collection('questions').find({ subject: 'Geography' }).toArray();
  console.log('Total Geography records:', allGeo.length);
  
  let dummyCount = 0;
  let duplicateCount = 0;
  let genuineCount = 0;
  
  const seenTexts = new Set();
  
  for (const q of allGeo) {
    const text = (q.questionText || '').trim();
    const isDummy = /UPSC CSE 202[0-4] Geography Question/i.test(text);
    
    if (isDummy) {
      dummyCount++;
      await db.collection('questions').updateOne(
        { _id: q._id },
        { $set: { isActive: false, isPublished: false } }
      );
    } else if (seenTexts.has(text)) {
      duplicateCount++;
      await db.collection('questions').updateOne(
        { _id: q._id },
        { $set: { isActive: false, isPublished: false } }
      );
    } else {
      seenTexts.add(text);
      genuineCount++;
      await db.collection('questions').updateOne(
        { _id: q._id },
        { $set: { isActive: true, isPublished: true, isPYQ: true, subject: 'Geography' } }
      );
    }
  }
  
  console.log('Audit & Cleanup Results:');
  console.log('Genuine records kept active:', genuineCount);
  console.log('Dummy records deactivated:', dummyCount);
  console.log('Duplicate records deactivated:', duplicateCount);
  
  const finalActive = await db.collection('questions').countDocuments({ subject: 'Geography', isActive: true, isPublished: true });
  console.log('Final active published Geography PYQs:', finalActive);
  
  process.exit(0);
}

run();
