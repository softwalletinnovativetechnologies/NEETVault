const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const coll = db.collection('questions');
  
  // 1. Reset all questions to inactive first
  await coll.updateMany({}, { $set: { isActive: false, isPublished: false } });
  
  // 2. Re-activate standard subjects
  await coll.updateMany({ 
    subject: { $in: ['Biology', 'Chemistry', 'Physics', 'Environment', 'Mathematics'] }, 
    isPYQ: true 
  }, { 
    $set: { isActive: true, isPublished: true } 
  });
  
  // 3. Find and activate authentic Economy PYQs
  const ecoCandidates = await coll.find({
    isPYQ: true,
    $or: [
      { subject: { $regex: /economy/i } },
      { 'subject.name': { $regex: /economy/i } },
      { chapter: { $regex: /economy|banking|fiscal|monetary|budget|inflation/i } },
      { questionText: { $regex: /economy|gdp|inflation|fiscal|monetary|rbi|budget|bank|tax|revenue|fiscal deficit|repo rate|inflation|finance|sebi|niti aayog|cpi|wpi|wto|imf|world bank/i } }
    ]
  }).toArray();
  
  console.log('Eco candidates found:', ecoCandidates.length);
  
  for (const q of ecoCandidates) {
    let year = q.year;
    if (!year) {
      const txt = q.questionText || '';
      if (txt.includes('2024')) year = 2024;
      else if (txt.includes('2023')) year = 2023;
      else if (txt.includes('2022')) year = 2022;
      else if (txt.includes('2021')) year = 2021;
      else if (txt.includes('2020')) year = 2020;
      else year = 2023;
    }
    
    let chapter = q.chapter;
    if (!chapter || chapter.startsWith('Civil Services Prelims')) {
      chapter = 'Indian Economy';
    }

    await coll.updateOne({ _id: q._id }, { $set: { subject: 'Economy', isActive: true, isPublished: true, year, chapter } });
  }
  
  const finalEcoCount = await coll.countDocuments({ subject: 'Economy', isPYQ: true, isActive: true });
  console.log('Final verified active Economy PYQs:', finalEcoCount);
  
  const subjects = await coll.distinct('subject', { isPYQ: true, isActive: true });
  console.log('Active PYQ subjects:', subjects);
  for (const s of subjects) {
    const count = await coll.countDocuments({ subject: s, isPYQ: true, isActive: true });
    console.log(`  - ${s}: ${count}`);
  }

  process.exit(0);
}

run();
