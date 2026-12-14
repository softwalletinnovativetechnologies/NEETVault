const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function cleanOptionContamination() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');
  const neetUgExam = await db.collection('exams').findOne({ code: 'NEET_UG' });

  const published = await col.find({
    questionType: 'PYQ',
    subject: 'Physics',
    isPublished: true,
    isActive: true,
    exam: neetUgExam._id,
    examCode: 'NEET_UG'
  }).toArray();

  let cleaned = 0;

  for (const q of published) {
    let modified = false;
    const newOptions = q.options.map(o => {
      let t = o.text || '';
      if (t.includes('Out of syllabus')) {
        modified = true;
        t = t.split('Out of syllabus')[0].trim();
      }
      return { ...o, text: t };
    });

    if (modified) {
      await col.updateOne({ _id: q._id }, { $set: { options: newOptions } });
      cleaned++;
    }
  }

  console.log(`Cleaned option contamination in ${cleaned} Physics PYQ records.`);
  await mongoose.disconnect();
}

cleanOptionContamination().catch(console.error);
