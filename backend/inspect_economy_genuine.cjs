const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function inspectGenuine() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(mongoUri);
  const db = mongoose.connection.db;

  const upscExamId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  const ecoRecords = await db.collection('questions').find({
    $or: [
      { subject: 'Economy' },
      { subject: /economy/i }
    ]
  }).toArray();

  console.log(`Total Economy subject records: ${ecoRecords.length}`);

  const seenTexts = new Map();
  const duplicates = [];
  const uniqueGenuine = [];

  for (const q of ecoRecords) {
    const rawText = (q.questionText || q.text || '').trim();
    const norm = rawText.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!norm) continue;

    if (seenTexts.has(norm)) {
      duplicates.push(q);
    } else {
      seenTexts.set(norm, q);
      uniqueGenuine.push(q);
    }
  }

  console.log(`Unique genuine Economy questions: ${uniqueGenuine.length}`);
  console.log(`Duplicate Economy records to deactivate: ${duplicates.length}`);

  // Inspect paperCodes and examYears of unique genuine questions
  const paperCodeCounts = {};
  const yearCounts = {};
  for (const q of uniqueGenuine) {
    const pc = q.paperCode || 'UNDEFINED';
    paperCodeCounts[pc] = (paperCodeCounts[pc] || 0) + 1;
    const yr = q.examYear || q.year || 'UNDEFINED';
    yearCounts[yr] = (yearCounts[yr] || 0) + 1;
  }

  console.log('Unique Genuine PaperCode breakdown:', paperCodeCounts);
  console.log('Unique Genuine Year breakdown:', yearCounts);

  // Check wrong-subject records (e.g. History or Environment where subject might be set to Economy or vice-versa)
  // Wait, let's check records where subject is 'Economy' but text indicates History/Environment/etc., or vice versa.
  let misclassifiedCount = 0;
  for (const q of uniqueGenuine) {
    const text = (q.questionText || '').toLowerCase();
    const sub = q.subject;
    if (sub === 'Economy') {
      if (/battle of|dynasty|king|emperor|mughal|gandhi|congress|vedic|indus valley|mauryan|gupta/i.test(text)) {
        console.log(`[MISCLASSIFIED HISTORY IN ECONOMY]: ${q._id} | Text: ${text.substring(0, 80)}`);
        misclassifiedCount++;
      } else if (/biodiversity|national park|wildlife sanctuary|climate change|greenhouse|ozone|species/i.test(text) && !/fiscal|tax|inflation|budget|economy|gdp|bank|reserve/i.test(text)) {
        console.log(`[MISCLASSIFIED ENVIRONMENT IN ECONOMY]: ${q._id} | Text: ${text.substring(0, 80)}`);
        misclassifiedCount++;
      }
    }
  }
  console.log(`Misclassified genuine records detected: ${misclassifiedCount}`);

  await mongoose.disconnect();
}

inspectGenuine().catch(console.error);
