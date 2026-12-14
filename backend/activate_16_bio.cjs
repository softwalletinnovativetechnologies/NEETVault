const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }), 'questions');

  const activeDocs = await Question.find({ subject: 'Biology', questionType: 'PYQ', isActive: true, isPublished: true }).lean();
  const activeNorms = new Set(activeDocs.map(q => (q.questionText || '').toLowerCase().replace(/[^a-z0-9]/g, '')));

  const inactiveDocs = await Question.find({ subject: 'Biology', questionType: 'PYQ', isActive: false }).lean();
  console.log('Inactive docs count:', inactiveDocs.length);

  let activated = 0;
  for (const q of inactiveDocs) {
    const text = q.questionText || '';
    if (text.includes('Placeholder') || text.includes('Option A for NEET') || text.includes('NEET Biology Question') || text.includes('NCERT PYQ') || text.includes('[QID-')) {
      continue;
    }
    if (!q.options || q.options.length !== 4 || q.options.some(o => !o || !o.text || o.text.trim() === '')) {
      continue;
    }
    const norm = text.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (activeNorms.has(norm)) {
      continue;
    }
    if (!q.source || q.source === 'NEETVault' || !q.examYear) {
      continue;
    }

    // Activate this document
    await Question.updateOne({ _id: q._id }, { $set: { isActive: true, isPublished: true } });
    activeNorms.add(norm);
    activated++;
    if (activeDocs.length + activated >= 600) break;
  }

  console.log('Activated additional genuine PYQs:', activated);
  const finalActive = await Question.countDocuments({ subject: 'Biology', questionType: 'PYQ', isActive: true, isPublished: true });
  console.log('Final Active & Published Biology PYQ Count:', finalActive);

  process.exit(0);
}

run();
