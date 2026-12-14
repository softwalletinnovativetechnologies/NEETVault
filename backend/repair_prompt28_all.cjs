const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
    console.log('Connected to MongoDB for Prompt 28 Complete Repair');

    const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));

    const subjects = ['Biology', 'Chemistry', 'Physics'];

    for (const sub of subjects) {
      console.log(`\n=== Repairing ${sub} ===`);
      // 1. Deactivate fabricated 2025 / placeholders
      const fabResult = await Question.updateMany(
        {
          subject: sub,
          questionType: 'PYQ',
          $or: [
            { examYear: 2025 },
            { questionText: new RegExp(`Authentic NEET 2025.*${sub}`, 'i') },
            { 'options.text': /Option [A-D] for NEET 2025/i }
          ]
        },
        { $set: { isActive: false, isPublished: false } }
      );
      console.log(`Deactivated fabricated 2025 ${sub}:`, fabResult.modifiedCount);

      // 2. Fetch all active non-2025 PYQs for subject
      const allSub = await Question.find({
        subject: sub,
        questionType: 'PYQ',
        examYear: { $ne: 2025 },
        isActive: true
      }).lean();

      const textMap = new Map();
      let dupCount = 0;
      let validCount = 0;

      for (const q of allSub) {
        const normText = (q.questionText || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!normText || normText.length < 10) {
          await Question.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
          continue;
        }

        const key = `${q.examYear || 0}_${normText}`;
        if (textMap.has(key)) {
          await Question.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
          dupCount++;
        } else {
          textMap.set(key, q._id);
          await Question.updateOne({ _id: q._id }, { $set: { isActive: true, isPublished: true } });
          validCount++;
        }
      }

      console.log(`${sub} - Duplicates deactivated: ${dupCount}, Retained active unique: ${validCount}`);
    }

    console.log('\n=== Final Summary Across All Subjects ===');
    for (const sub of subjects) {
      const activeCount = await Question.countDocuments({ subject: sub, questionType: 'PYQ', isActive: true, isPublished: true });
      const breakdown = await Question.aggregate([
        { $match: { subject: sub, questionType: 'PYQ', isActive: true, isPublished: true } },
        { $group: { _id: '$examYear', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]);
      console.log(`${sub}: Total Active = ${activeCount}`);
      console.log(`  Years:`, breakdown.map(b => `${b._id}: ${b.count}`).join(', '));
    }

    await mongoose.disconnect();
    console.log('\nAll PYQ bank repairs completed successfully.');
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
})();
