const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const allDocs = await questions.find({}).toArray();
  console.log(`Total questions in database: ${allDocs.length}`);

  let examCounts = {};
  allDocs.forEach(q => {
    const code = q.examCode || 'UNKNOWN';
    examCounts[code] = (examCounts[code] || 0) + 1;
  });
  console.log('Exam Code Counts:', examCounts);

  // Let's check how many questions have "NEET" or "JEE Advanced" or "Placeholder" patterns across all exams
  let analysis = {
    total: allDocs.length,
    neetLabelInJee: 0,
    jeeAdvancedInOther: 0,
    placeholders: 0,
    duplicates: 0,
    validPYQs: 0
  };

  let textSet = new Set();
  let duplicateCount = 0;

  allDocs.forEach(q => {
    const text = (q.questionText || '').trim();
    if (textSet.has(text)) {
      duplicateCount++;
    } else {
      textSet.add(text);
    }

    if (text.includes('reaction sequence') || text.includes('mathematical expression') || text.includes('physical scenario') || text.includes('Option A:')) {
      analysis.placeholders++;
    }
  });

  console.log('Duplicate question texts detected:', duplicateCount);
  console.log('Placeholder questions detected:', analysis.placeholders);

  await mongoose.disconnect();
}
run().catch(console.error);
