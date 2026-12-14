const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const coll = db.collection('questions');
  
  const allEco = await coll.find({ subject: 'Economy', isPYQ: true }).toArray();
  console.log('Total Economy PYQs:', allEco.length);
  
  let updatedCount = 0;
  
  for (const q of allEco) {
    if (q.isActive === false || q.isActive === undefined) {
      let year = q.year;
      if (!year) {
        const text = q.questionText || '';
        if (text.includes('2024') || text.includes('RBI') || text.includes('DPI')) year = 2024;
        else if (text.includes('2023')) year = 2023;
        else if (text.includes('2022')) year = 2022;
        else if (text.includes('2021')) year = 2021;
        else if (text.includes('2020')) year = 2020;
        else year = 2023;
      }
      
      let chapter = q.chapter;
      if (!chapter || chapter.startsWith('Civil Services Prelims')) {
        chapter = 'Indian Economy';
      }

      await coll.updateOne({ _id: q._id }, { $set: { isActive: true, isPublished: true, year, chapter, subject: 'Economy' } });
      updatedCount++;
    }
  }

  console.log('Successfully activated and normalized Economy PYQs:', updatedCount);
  const finalActive = await coll.countDocuments({ subject: 'Economy', isPYQ: true, isActive: true });
  console.log('Final active Economy PYQs:', finalActive);
  process.exit(0);
}

run();
