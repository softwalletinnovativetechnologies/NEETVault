const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));

  const bioCount = await Question.countDocuments({ subject: 'Biology', questionType: 'PYQ', isActive: true, isPublished: true });
  const chemCount = await Question.countDocuments({ subject: 'Chemistry', questionType: 'PYQ', isActive: true, isPublished: true });
  const physCount = await Question.countDocuments({ subject: 'Physics', questionType: 'PYQ', isActive: true, isPublished: true });

  console.log('Runtime DB Active Counts:');
  console.log('- Biology:', bioCount);
  console.log('- Chemistry:', chemCount);
  console.log('- Physics:', physCount);

  // Check for any remaining placeholders or fabricated records
  const placeholders = await Question.countDocuments({
    questionType: 'PYQ',
    isActive: true,
    $or: [
      { examYear: 2025 },
      { questionText: /Authentic NEET 2025/i },
      { 'options.text': /Option [A-D] for NEET 2025/i }
    ]
  });
  console.log('Fabricated 2025 / placeholders active:', placeholders);

  // Check for exact duplicates among active questions
  for (const sub of ['Biology', 'Chemistry', 'Physics']) {
    const docs = await Question.find({ subject: sub, questionType: 'PYQ', isActive: true, isPublished: true }).lean();
    const set = new Set();
    let dups = 0;
    for (const d of docs) {
      const norm = (d.questionText || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const key = `${d.examYear}_${norm}`;
      if (set.has(key)) dups++;
      else set.add(key);
    }
    console.log(`- ${sub} duplicate active records:`, dups);
  }

  await mongoose.disconnect();
})();
