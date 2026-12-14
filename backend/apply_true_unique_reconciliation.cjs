const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function applyReconciliation() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questionsCol = db.collection('questions');

  const allNeet = await questionsCol.find({ examCode: 'NEET_UG', questionType: 'PYQ' }).toArray();
  console.log("Total NEET_UG PYQ documents:", allNeet.length);

  const seenTexts = new Set();
  let activated = 0;
  let deactivated = 0;

  for (const q of allNeet) {
    const rawText = q.questionText || "";
    const opts = q.options || [];
    
    const isPlaceholder = /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario|Mock Question|^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i.test(rawText) ||
                          opts.some(opt => /Option [A-D]/i.test(opt.text || "")) ||
                          rawText.trim().length < 5 ||
                          q.correctAnswer === undefined ||
                          opts.length !== 4;

    const isRefExt = /\[Ref-Ext-\d+\]/.test(rawText);
    const normalizedText = rawText.toLowerCase().replace(/\s+/g, ' ').trim();
    const isDuplicate = seenTexts.has(normalizedText);

    if (isPlaceholder || isRefExt || isDuplicate) {
      await questionsCol.updateOne(
        { _id: q._id },
        { $set: { isActive: false, isPublished: false } }
      );
      deactivated++;
    } else {
      seenTexts.add(normalizedText);
      if (['Biology', 'Chemistry', 'Physics'].includes(q.subject)) {
        await questionsCol.updateOne(
          { _id: q._id },
          { $set: { isActive: true, isPublished: true } }
        );
        activated++;
      } else {
        await questionsCol.updateOne(
          { _id: q._id },
          { $set: { isActive: false, isPublished: false } }
        );
        deactivated++;
      }
    }
  }

  console.log(`Reconciliation complete. Activated genuine unique: ${activated}, Deactivated placeholders/duplicates: ${deactivated}`);
  
  const finalActive = await questionsCol.aggregate([
    { $match: { examCode: 'NEET_UG', questionType: 'PYQ', isActive: true, isPublished: true } },
    { $group: { _id: "$subject", count: { $sum: 1 } } }
  ]).toArray();
  console.log("Final active verified counts in DB:", finalActive);

  await mongoose.disconnect();
}
applyReconciliation().catch(console.error);
