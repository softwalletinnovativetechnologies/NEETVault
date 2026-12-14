const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  for (const subject of ['Biology', 'Physics', 'Chemistry']) {
    const records = await questions.find({ examCode: 'NEET_UG', subject, questionType: 'PYQ', isPublished: true, isActive: true }).toArray();
    const stats = { jeeAdvanced: 0, jeeMain: 0, upsc: 0, placeholderText: 0, genericOptions: 0, tooShort: 0, valid: 0 };
    records.forEach(q => {
      const text = q.questionText || "";
      const opts = q.options || [];
      if (/JEE Advanced/i.test(text)) stats.jeeAdvanced++;
      else if (/JEE Main/i.test(text)) stats.jeeMain++;
      else if (/UPSC/i.test(text)) stats.upsc++;
      else if (/mathematical expression|reaction sequence|physical scenario|^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i.test(text)) stats.placeholderText++;
      else if (opts.some(opt => /Option [A-D]/i.test(opt.text || ""))) stats.genericOptions++;
      else if (text.trim().length < 5) stats.tooShort++;
      else stats.valid++;
    });
    console.log(`Subject: ${subject} | Total: ${records.length}`, stats);
  }
  await mongoose.disconnect();
}
check().catch(console.error);
