const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function inspect() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questionsCol = db.collection('questions');

  const all = await questionsCol.find({
    $or: [
      { examCode: 'NEET_UG' },
      { subject: { $in: ['Biology', 'Physics', 'Chemistry', 'Botany', 'Zoology'] } }
    ]
  }).toArray();

  console.log("Total records matched:", all.length);

  const stats = {
    Biology: { total: 0, genuinePYQ: 0, practice: 0, placeholder: 0 },
    Chemistry: { total: 0, genuinePYQ: 0, practice: 0, placeholder: 0 },
    Physics: { total: 0, genuinePYQ: 0, practice: 0, placeholder: 0 }
  };

  all.forEach(q => {
    const sub = q.subject === 'Botany' || q.subject === 'Zoology' ? 'Biology' : q.subject;
    if (!stats[sub]) return;
    stats[sub].total++;

    const text = q.questionText || "";
    const opts = q.options || [];
    const isPlaceholder = /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario|Mock Question|^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i.test(text) ||
                          opts.some(opt => /Option [A-D]/i.test(opt.text || "")) ||
                          text.trim().length < 5;

    if (q.questionType === 'PYQ' && !isPlaceholder && q.isActive) {
      stats[sub].genuinePYQ++;
    } else if (isPlaceholder) {
      stats[sub].placeholder++;
    } else if (q.questionType === 'PRACTICE') {
      stats[sub].practice++;
    }
  });

  console.log("Breakdown by subject:", stats);
  await mongoose.disconnect();
}
inspect().catch(console.error);
