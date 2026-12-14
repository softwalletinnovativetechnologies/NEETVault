const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const questions = await db.collection('questions').find({
    $or: [
      { subject: /economy/i },
      { 'subject.name': /economy/i },
      { topic: /economy/i },
      { category: /economy/i }
    ]
  }).toArray();

  const textMap = {};
  questions.forEach(q => {
    const t = (q.questionText || q.text || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!textMap[t]) {
      textMap[t] = [];
    }
    textMap[t].push(q);
  });

  let archivedCount = 0;
  let canonicalCount = 0;

  for (const [t, arr] of Object.entries(textMap)) {
    // Sort to choose the canonical record
    // Criteria: has complete chapter / not "Civil Services Prelims Topic", has exam set, etc.
    arr.sort((a, b) => {
      const aIsPlaceholder = (a.chapter === 'Civil Services Prelims Topic' || !a.chapter || a.chapter === 'Indian Economy');
      const bIsPlaceholder = (b.chapter === 'Civil Services Prelims Topic' || !b.chapter || b.chapter === 'Indian Economy');
      if (aIsPlaceholder && !bIsPlaceholder) return 1;
      if (!aIsPlaceholder && bIsPlaceholder) return -1;
      // Also prefer longer ID creation or earlier ID / more references if any
      return 0;
    });

    const canonical = arr[0];
    canonicalCount++;
    console.log(`\nCanonical ID: ${canonical._id} | Chapter: ${canonical.chapter} | Text: ${t.substring(0, 50)}...`);

    // Ensure canonical is active and published
    await db.collection('questions').updateOne(
      { _id: canonical._id },
      { $set: { isActive: true, isPublished: true, isPYQ: true } }
    );

    // Archive the rest (or deactivate from student-facing view)
    for (let i = 1; i < arr.length; i++) {
      const dup = arr[i];
      archivedCount++;
      console.log(`  -> Archiving duplicate ID: ${dup._id} (Chapter: ${dup.chapter}, QNo: ${dup.questionNumber || dup.qNo})`);
      await db.collection('questions').updateOne(
        { _id: dup._id },
        { $set: { isActive: false, isPublished: false } }
      );
    }
  }

  console.log(`\nEconomy Deduplication Complete! Canonical unique questions: ${canonicalCount}, Archived duplicates: ${archivedCount}`);

  // Final check of active Economy PYQ count
  const activeEco = await db.collection('questions').countDocuments({
    $or: [
      { subject: /economy/i },
      { 'subject.name': /economy/i },
      { topic: /economy/i },
      { category: /economy/i }
    ],
    isActive: true,
    isPublished: true
  });
  console.log('Active Unique Economy PYQs for Students:', activeEco);

  process.exit(0);
}
run();
