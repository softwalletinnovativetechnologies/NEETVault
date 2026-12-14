const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const neetChem = await questions.find({ examCode: 'NEET_UG', subject: 'Chemistry', questionType: 'PYQ', isPublished: true, isActive: true }).toArray();
  
  const reasons = {
    jeeAdvanced: 0,
    jeeMain: 0,
    upsc: 0,
    placeholderText: 0,
    genericOptions: 0,
    tooShort: 0,
    valid: 0
  };

  neetChem.forEach(q => {
    const text = q.questionText || "";
    const opts = q.options || [];
    if (/JEE Advanced/i.test(text)) reasons.jeeAdvanced++;
    else if (/JEE Main/i.test(text)) reasons.jeeMain++;
    else if (/UPSC/i.test(text)) reasons.upsc++;
    else if (/mathematical expression|reaction sequence|physical scenario|^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i.test(text)) reasons.placeholderText++;
    else if (opts.some(opt => /Option [A-D]/i.test(opt.text || ""))) reasons.genericOptions++;
    else if (text.trim().length < 5) reasons.tooShort++;
    else reasons.valid++;
  });

  console.log('NEET UG Chemistry Breakdown:', reasons);
  await mongoose.disconnect();
}
check().catch(console.error);
