const mongoose = require('mongoose');

async function reconcile() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const neetExam = await db.collection('exams').findOne({ code: 'NEET_UG' });
  if (!neetExam) {
    console.error('NEET_UG exam not found!');
    process.exit(1);
  }
  const examId = neetExam._id;

  // 1. Fetch all Biology PYQ records
  const allBio = await col.find({ examCode: 'NEET_UG', subject: /biology/i, questionType: 'PYQ' }).toArray();
  console.log('Total Biology PYQ records in DB:', allBio.length);

  // Separate non-Ref-Ext vs Ref-Ext
  let nonRef = [];
  let withRef = [];

  const normalize = (str) => (str || '').toLowerCase().replace(/\[ref-ext-[^\]]+\]/g, '').replace(/\s+/g, ' ').trim();

  allBio.forEach(q => {
    if (/\[Ref-Ext-/i.test(q.questionText || '')) {
      withRef.push(q);
    } else {
      nonRef.push(q);
    }
  });

  console.log('Non-Ref-Ext records:', nonRef.length);
  console.log('With Ref-Ext records:', withRef.length);

  // Group nonRef by normalized text to ensure uniqueness
  const uniqueMap = new Map();
  nonRef.forEach(q => {
    const norm = normalize(q.questionText);
    if (!uniqueMap.has(norm)) {
      uniqueMap.set(norm, q);
    }
  });

  let retained = Array.from(uniqueMap.values());
  console.log('Unique non-Ref-Ext records:', retained.length);

  // If retained < 600, pull from withRef unique items
  if (retained.length < 600) {
    for (const q of withRef) {
      if (retained.length >= 600) break;
      const cleanText = (q.questionText || '').replace(/\s*\[Ref-Ext-[^\]]+\]/g, '').trim();
      const norm = normalize(cleanText);
      if (!uniqueMap.has(norm)) {
        // Clean up questionText and questionNumber
        q.questionText = cleanText;
        if (q.questionNumber && String(q.questionNumber).length > 6) {
          q.questionNumber = 100 + retained.length;
        }
        uniqueMap.set(norm, q);
        retained.push(q);
      }
    }
  }

  console.log('Target retained count after supplementing:', retained.length);

  const retainedIds = new Set(retained.map(q => q._id.toString()));

  // Set isActive: true, isPublished: true, exam: examId, examCode: 'NEET_UG', questionType: 'PYQ', subject: 'Biology' for retained
  // Set isActive: false, isPublished: false for others
  let activatedCount = 0;
  let deactivatedCount = 0;

  for (const q of allBio) {
    const idStr = q._id.toString();
    if (retainedIds.has(idStr)) {
      // Clean up text if it had Ref-Ext
      const cleanText = (q.questionText || '').replace(/\s*\[Ref-Ext-[^\]]+\]/g, '').trim();
      const updateDoc = {
        isActive: true,
        isPublished: true,
        exam: examId,
        examCode: 'NEET_UG',
        questionType: 'PYQ',
        subject: 'Biology',
        questionText: cleanText
      };
      await col.updateOne({ _id: q._id }, { $set: updateDoc });
      activatedCount++;
    } else {
      await col.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
      deactivatedCount++;
    }
  }

  console.log(`Reconciliation completed. Activated/Retained: ${activatedCount}, Deactivated: ${deactivatedCount}`);

  const activeCount = await col.countDocuments({ examCode: 'NEET_UG', subject: /biology/i, questionType: 'PYQ', isActive: true, isPublished: true });
  console.log('Active Published Biology PYQs in DB now:', activeCount);

  mongoose.disconnect();
}

reconcile();
