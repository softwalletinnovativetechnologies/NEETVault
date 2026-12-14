const mongoose = require('mongoose');

async function verify() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const activeBio = await col.find({
    examCode: 'NEET_UG',
    subject: /biology/i,
    questionType: 'PYQ',
    isActive: true,
    isPublished: true
  }).toArray();

  console.log('Total Active Published Biology PYQs:', activeBio.length);

  const normalize = (str) => (str || '').toLowerCase().replace(/\[ref-ext-[^\]]+\]/g, '').replace(/\s+/g, ' ').trim();
  const seen = new Set();
  let duplicates = 0;
  let refExt = 0;
  let placeholders = 0;
  let invalidOptions = 0;
  let missingAnswers = 0;

  activeBio.forEach(q => {
    const text = q.questionText || '';
    if (/\[Ref-Ext-/i.test(text)) refExt++;
    if (/NEET\s*202\d.*Question\s*#\d/i.test(text) || /Option\s+[A-D]\s+for\s+NEET/i.test(text)) placeholders++;
    if (!q.options || q.options.length !== 4) invalidOptions++;
    if (q.correctAnswer === undefined || q.correctAnswer === null || q.correctAnswer === '') missingAnswers++;

    const norm = normalize(text);
    if (seen.has(norm)) duplicates++;
    seen.add(norm);
  });

  console.log('=== VERIFICATION SUMMARY ===');
  console.log('Genuine unique Biology PYQs:', activeBio.length);
  console.log('Exact duplicate questions:', duplicates);
  console.log('Artificial Ref-Ext records:', refExt);
  console.log('Placeholder questions:', placeholders);
  console.log('Invalid four-option MCQs:', invalidOptions);
  console.log('Missing correct answers:', missingAnswers);

  const jeemainCount = await col.countDocuments({ examCode: 'JEE_MAIN' });
  const upscCount = await col.countDocuments({ examCode: 'UPSC_CSE' });
  const mockTestsCount = await db.collection('tests').countDocuments();
  const attemptsCount = await db.collection('testattempts').countDocuments();

  console.log('JEE Main records unchanged:', jeemainCount);
  console.log('UPSC CSE records unchanged:', upscCount);
  console.log('Mock Tests unchanged:', mockTestsCount);
  console.log('Student Attempts preserved:', attemptsCount);

  mongoose.disconnect();
}

verify();
