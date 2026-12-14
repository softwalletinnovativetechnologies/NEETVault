const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function auditTrueUnique() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questionsCol = db.collection('questions');

  const allNeet = await questionsCol.find({ examCode: 'NEET_UG', questionType: 'PYQ' }).toArray();
  console.log("Total NEET_UG PYQ documents in DB:", allNeet.length);

  const validBySubject = { Biology: [], Chemistry: [], Physics: [] };
  const seenTexts = new Set();

  let stats = {
    total: allNeet.length,
    placeholders: 0,
    refExtDuplicates: 0,
    textDuplicates: 0,
    validUnique: { Biology: 0, Chemistry: 0, Physics: 0 }
  };

  for (const q of allNeet) {
    const rawText = q.questionText || "";
    const opts = q.options || [];
    
    // Check placeholder / templates
    const isPlaceholder = /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario|Mock Question|^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i.test(rawText) ||
                          opts.some(opt => /Option [A-D]/i.test(opt.text || "")) ||
                          rawText.trim().length < 5 ||
                          q.correctAnswer === undefined ||
                          opts.length !== 4;

    if (isPlaceholder) {
      stats.placeholders++;
      continue;
    }

    // Check [Ref-Ext-...]
    if (/\[Ref-Ext-\d+\]/.test(rawText)) {
      stats.refExtDuplicates++;
      continue;
    }

    // Normalize question text for duplicate detection
    const normalizedText = rawText.toLowerCase().replace(/\s+/g, ' ').trim();
    if (seenTexts.has(normalizedText)) {
      stats.textDuplicates++;
      continue;
    }

    seenTexts.add(normalizedText);

    const sub = q.subject;
    if (validBySubject[sub]) {
      validBySubject[sub].push(q);
      stats.validUnique[sub]++;
    }
  }

  console.log("=== AUDIT RESULTS ===");
  console.log("Total records:", stats.total);
  console.log("Placeholders/Invalid:", stats.placeholders);
  console.log("Artificial [Ref-Ext] duplicates:", stats.refExtDuplicates);
  console.log("Text duplicates:", stats.textDuplicates);
  console.log("Valid Unique Genuine PYQs per subject:", stats.validUnique);
  console.log("Total Valid Unique Genuine PYQs:", stats.validUnique.Biology + stats.validUnique.Chemistry + stats.validUnique.Physics);

  await mongoose.disconnect();
}
auditTrueUnique().catch(console.error);
