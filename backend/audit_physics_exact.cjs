const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function auditPhysicsExact() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const allPhys = await col.find({
    subject: 'Physics',
    questionType: 'PYQ'
  }).toArray();

  console.log(`Total Physics PYQs in DB: ${allPhys.length}`);

  let genuine = [];
  let quarantined = [];

  const seenTexts = new Map();

  for (const q of allPhys) {
    const text = (q.questionText || '').trim();
    const source = (q.source || '').trim();
    const options = q.options || [];
    const ans = q.correctAnswer;

    // Check if placeholder or missing options/answer or JEE contamination
    const isPlaceholder = !text || text.length < 15 || /Option [A-D] for/i.test(text) || /Question #/i.test(text);
    const hasValidOptions = Array.isArray(options) && options.length === 4 && options.every(o => o && typeof o.text === 'string' && o.text.trim().length > 0);
    const hasValidAnswer = ['A', 'B', 'C', 'D'].includes(ans);
    const isJeeContamination = /JEE|Advanced/i.test(source) || /JEE/i.test(text);

    // Genuine NEET UG criteria: source indicates NEET or genuine NTA paper, valid options, valid answer, not JEE contamination, not placeholder
    const isNeetSource = /NEET|NCERT/i.test(source) && !isJeeContamination;

    const normText = text.toLowerCase().replace(/\s+/g, ' ');
    const isDuplicate = seenTexts.has(normText);

    if (!isDuplicate && isNeetSource && hasValidOptions && hasValidAnswer && !isPlaceholder) {
      seenTexts.set(normText, q._id.toString());
      genuine.push(q);
    } else {
      quarantined.push({ id: q._id, reason: isDuplicate ? 'DUPLICATE' : (!isNeetSource ? 'JEE/NON_NEET_SOURCE' : (!hasValidOptions || !hasValidAnswer ? 'INVALID_OPTS_OR_ANS' : 'PLACEHOLDER_OR_UNVERIFIED')) });
    }
  }

  console.log(`Genuine NEET Physics PYQs identified: ${genuine.length}`);
  console.log(`Quarantined records: ${quarantined.length}`);

  // Breakdown of genuine by year / source
  const genByYear = {};
  const genBySource = {};
  genuine.forEach(q => {
    const yr = q.year || q.examYear || 'NO_YEAR';
    genByYear[yr] = (genByYear[yr] || 0) + 1;
    const src = q.source || 'NO_SOURCE';
    genBySource[src] = (genBySource[src] || 0) + 1;
  });

  console.log('Genuine by Year:', genByYear);
  console.log('Genuine by Source:', genBySource);

  await mongoose.disconnect();
}

auditPhysicsExact().catch(console.error);
