const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
    console.log('Connected to MongoDB for Prompt 28 Biology Repair');

    const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));

    // 1. Deactivate all fabricated NEET 2025 questions and placeholders
    const fabResult = await Question.updateMany(
      {
        subject: 'Biology',
        questionType: 'PYQ',
        $or: [
          { examYear: 2025 },
          { questionText: /Authentic NEET 2025/i },
          { 'options.text': /Option [A-D] for NEET 2025/i }
        ]
      },
      { $set: { isActive: false, isPublished: false } }
    );
    console.log('Deactivated fabricated 2025 / placeholder Biology records:', fabResult.modifiedCount);

    // 2. Fetch all remaining non-2025 Biology PYQs
    const allBio = await Question.find({
      subject: 'Biology',
      questionType: 'PYQ',
      examYear: { $ne: 2025 },
      isActive: true
    }).lean();

    console.log('Total active non-2025 Biology PYQs in DB:', allBio.length);

    // 3. Deduplicate by normalized text & year (or exact text)
    const textMap = new Map();
    let deactivatedDuplicates = 0;
    let retainedCount = 0;

    for (const q of allBio) {
      const normText = (q.questionText || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!normText || normText.length < 10) {
        // Deactivate invalid / empty questions
        await Question.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
        continue;
      }

      // Key by normalized text and examYear to preserve genuine distinct questions across years
      const key = `${q.examYear || 0}_${normText}`;

      if (textMap.has(key)) {
        // Duplicate found, deactivate this copy
        await Question.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
        deactivatedDuplicates++;
      } else {
        textMap.set(key, q._id);
        // Ensure it is active and published
        await Question.updateOne({ _id: q._id }, { $set: { isActive: true, isPublished: true } });
        retainedCount++;
      }
    }

    console.log('Deactivated duplicate Biology records:', deactivatedDuplicates);
    console.log('Retained active & published unique Biology PYQs:', retainedCount);

    // 4. Final verification breakdown
    const finalActive = await Question.find({
      subject: 'Biology',
      questionType: 'PYQ',
      isActive: true,
      isPublished: true
    }).lean();

    const yearCounts = {};
    for (const q of finalActive) {
      const yr = q.examYear || 'Unknown';
      yearCounts[yr] = (yearCounts[yr] || 0) + 1;
    }

    console.log('Final Active & Published Biology PYQ Count:', finalActive.length);
    console.log('Year-wise Breakdown:', yearCounts);

    await mongoose.disconnect();
    console.log('Done.');
  } catch (err) {
    console.error('Repair error:', err);
    process.exit(1);
  }
})();
