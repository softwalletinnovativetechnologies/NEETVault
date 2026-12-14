const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const neetChem = await questions.find({ examCode: 'NEET_UG', subject: 'Chemistry', questionType: 'PYQ', isPublished: true, isActive: true }).toArray();
  
  let validRecords = [];
  let excluded = {
    jeeAdvanced: 0,
    jeeMain: 0,
    upsc: 0,
    placeholder: 0,
    genericOptions: 0,
    invalidText: 0,
    duplicates: 0
  };

  const seenTexts = new Set();

  neetChem.forEach(q => {
    const text = q.questionText || "";
    const opts = q.options || [];

    if (/JEE Advanced/i.test(text) || /JEE Advanced/i.test(q.source || "")) {
      excluded.jeeAdvanced++;
    } else if (/JEE Main/i.test(text) || /JEE Main/i.test(q.source || "")) {
      excluded.jeeMain++;
    } else if (/UPSC/i.test(text) || /UPSC/i.test(q.source || "")) {
      excluded.upsc++;
    } else if (/mathematical expression|reaction sequence|physical scenario|^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i.test(text)) {
      excluded.placeholder++;
    } else if (opts.some(opt => /Option [A-D]/i.test(opt.text || ""))) {
      excluded.genericOptions++;
    } else if (!text.trim() || text.trim().length < 5) {
      excluded.invalidText++;
    } else {
      const cleanText = text.trim().toLowerCase();
      if (seenTexts.has(cleanText)) {
        excluded.duplicates++;
      } else {
        seenTexts.add(cleanText);
        validRecords.push(q);
      }
    }
  });

  console.log('NEET Chemistry Total:', neetChem.length);
  console.log('Excluded breakdown:', excluded);
  console.log('Final Valid & Eligible NEET Chemistry Count:', validRecords.length);

  await mongoose.disconnect();
}
check().catch(console.error);
