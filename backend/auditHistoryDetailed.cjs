const mongoose = require('mongoose');
dotenv = require('dotenv');
dotenv.config({ path: 'backend/.env' });

async function auditHistory() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const totalHistory = await Question.countDocuments({ subject: 'History' });
  console.log('Total History questions in DB:', totalHistory);
  
  const historyDocs = await Question.find({ subject: 'History' }).lean();
  
  let duplicateCount = 0;
  let rbiCount = 0;
  let stupaCount = 0;
  let noOptionsCount = 0;
  let dummyCount = 0;
  let incorrectSubjectCount = 0;
  let incorrectChapterCount = 0;
  
  const textMap = new Map();
  const duplicates = [];
  
  historyDocs.forEach((q, idx) => {
    const text = (q.questionText || q.text || '').trim().toLowerCase();
    if (!text || text.length < 5) {
      dummyCount++;
    }
    if (!q.options || q.options.length < 4) {
      noOptionsCount++;
    }
    
    // Check for RBI / Economy
    if (text.includes('rbi') || text.includes('reserve bank') || text.includes('monetary policy') || text.includes('repo rate') || text.includes('inflation') || text.includes('capital adequacy') || text.includes('non-banking financial company') || text.includes('nbfc')) {
      rbiCount++;
      console.log('RBI/Economy question in History:', q._id, text.substring(0, 80));
    }
    
    // Check for Stupa
    if (text.includes('stupa')) {
      stupaCount++;
      console.log('Stupa question in History:', q._id, 'Chapter:', q.chapter, text.substring(0, 80));
    }
    
    // Normalized text key for duplicates
    const normText = text.replace(/[^a-z0-9]/g, '');
    if (textMap.has(normText)) {
      duplicateCount++;
      const existing = textMap.get(normText);
      duplicates.push({ id: q._id, duplicateOf: existing._id, text: text.substring(0, 60) });
      console.log('Duplicate found:', q._id, 'matches', existing._id, 'Text snippet:', text.substring(0, 50));
    } else {
      textMap.set(normText, q);
    }
  });
  
  console.log({
    totalHistory,
    dummyCount,
    noOptionsCount,
    rbiCount,
    stupaCount,
    duplicateCount,
    uniqueTexts: textMap.size
  });
  
  await mongoose.disconnect();
}

auditHistory().catch(console.error);
