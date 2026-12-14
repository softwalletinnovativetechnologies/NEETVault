const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function reconcile() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questionsCol = db.collection('questions');

  console.log("=== STARTING NEET PYQ RECONCILIATION & PLACEHOLDER DEACTIVATION ===");

  const allNeet = await questionsCol.find({ examCode: 'NEET_UG', questionType: 'PYQ' }).toArray();
  console.log("Total NEET_UG PYQ records found:", allNeet.length);

  let deactivatedCount = 0;
  let activeValidCount = { Biology: 0, Chemistry: 0, Physics: 0 };

  for (const q of allNeet) {
    const text = q.questionText || "";
    const opts = q.options || [];
    const isPlaceholder = /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario|Mock Question|^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i.test(text) ||
                          opts.some(opt => /Option [A-D]/i.test(opt.text || "")) ||
                          text.trim().length < 5 ||
                          !q.answer ||
                          opts.length !== 4;

    const sub = q.subject;
    if (isPlaceholder) {
      if (q.isActive || q.isPublished) {
        await questionsCol.updateOne(
          { _id: q._id },
          { $set: { isActive: false, isPublished: false } }
        );
        deactivatedCount++;
      }
    } else {
      if (sub === 'Biology' || sub === 'Physics' || sub === 'Chemistry') {
        // Ensure active and published if valid
        if (!q.isActive || !q.isPublished) {
          await questionsCol.updateOne(
            { _id: q._id },
            { $set: { isActive: true, isPublished: true } }
          );
        }
        activeValidCount[sub]++;
      }
    }
  }

  console.log(`Deactivated ${deactivatedCount} placeholder/contaminated records.`);
  console.log("Final verified genuine active valid NEET PYQ counts per subject:", activeValidCount);

  await mongoose.disconnect();
}
reconcile().catch(console.error);
