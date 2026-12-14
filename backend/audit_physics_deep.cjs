const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function deepAuditPhysics() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const neetPhys = await db.collection('questions').find({ subject: 'Physics', examCode: 'NEET_UG' }).toArray();
  
  const pyqs = neetPhys.filter(q => q.questionType === 'PYQ');
  console.log(`Total NEET UG Physics PYQs: ${pyqs.length}`);

  let placeholders = 0;
  let artificialVariants = 0;
  let duplicates = 0;
  let unverified = 0;
  let genuine = 0;

  const textMap = new Map();
  const duplicateIds = new Set();

  pyqs.forEach((q, idx) => {
    const text = (q.questionText || '').trim().toLowerCase();
    const source = (q.source || '').trim();
    const qNum = q.questionNumber;
    const year = q.year;

    // Check placeholder
    const isPlaceholder = text.includes('placeholder') || text.includes('dummy') || text.length < 10 || !q.options || q.options.length < 4;
    // Check artificial variants / numbering
    const isArtificialVariant = text.includes('variant') || (qNum > 200 && year);
    // Check unverified (e.g. missing year or source or generic text)
    const isUnverified = !year || (!source && !text.includes('neet'));

    if (isPlaceholder) placeholders++;
    if (isArtificialVariant) artificialVariants++;
    if (isUnverified && !isPlaceholder) unverified++;

    // Duplicate check by normalized text
    const normText = text.replace(/[^a-z0-9]/g, '');
    if (normText.length > 15) {
      if (textMap.has(normText)) {
        duplicates++;
        duplicateIds.add(q._id.toString());
      } else {
        textMap.set(normText, q._id.toString());
      }
    }
  });

  console.log({
    totalPYQs: pyqs.length,
    placeholders,
    artificialVariants,
    duplicates,
    unverified
  });

  // Let's sample some PYQs
  console.log('\nSample PYQs:');
  pyqs.slice(0, 5).forEach((q, i) => {
    console.log(`[${i+1}] ID: ${q._id}, Year: ${q.year}, QNum: ${q.questionNumber}, Source: ${q.source}, Chapter: ${q.chapter}`);
    console.log(`    Text: ${(q.questionText || '').substring(0, 100)}...`);
    console.log(`    Options: ${q.options ? q.options.length : 0}, Ans: ${q.correctAnswer}`);
  });

  await mongoose.disconnect();
}

deepAuditPhysics().catch(console.error);
