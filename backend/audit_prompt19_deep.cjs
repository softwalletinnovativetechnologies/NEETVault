const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const jeeMainDocs = await questions.find({ examCode: 'JEE_MAIN' }).toArray();
  console.log(`\n=== Detailed Audit of JEE_MAIN (${jeeMainDocs.length} records) ===`);
  
  let subjects = {};
  let years = {};
  let patterns = {
    reactionSequence: 0,
    optionAForNeet: 0,
    neetUniqueMock: 0,
    jeeAdvanced: 0,
    placeholderText: 0,
    genericOptions: 0,
    neetLabel: 0
  };

  jeeMainDocs.forEach(q => {
    subjects[q.subject] = (subjects[q.subject] || 0) + 1;
    years[q.examYear] = (years[q.examYear] || 0) + 1;

    const text = (q.questionText || '').toLowerCase();
    if (text.includes('reaction sequence')) patterns.reactionSequence++;
    if (text.includes('option a for neet') || text.includes('option a:')) patterns.placeholderText++;
    if (text.includes('neet') || text.includes('neetu')) patterns.neetLabel++;
    if (text.includes('jee advanced')) patterns.jeeAdvanced++;

    if (q.options) {
      q.options.forEach(opt => {
        const optText = (typeof opt === 'string' ? opt : opt.text || '').toLowerCase();
        if (optText.includes('option a') || optText.includes('formation of major stable product') || optText.includes('placeholder')) {
          patterns.genericOptions++;
        }
      });
    }
  });

  console.log('Subjects:', subjects);
  console.log('Years:', years);
  console.log('Detected Patterns:', patterns);

  // Let's check a few JEE Main Mathematics and Physics questions
  const mathDocs = await questions.find({ examCode: 'JEE_MAIN', subject: 'Mathematics' }).limit(5).toArray();
  console.log('\n--- Sample JEE Main Mathematics ---');
  mathDocs.forEach((q, i) => {
    console.log(`${i+1}. ID: ${q._id} | Year: ${q.examYear} | Text: ${(q.questionText || '').substring(0, 80)}...`);
  });

  const physDocs = await questions.find({ examCode: 'JEE_MAIN', subject: 'Physics' }).limit(5).toArray();
  console.log('\n--- Sample JEE Main Physics ---');
  physDocs.forEach((q, i) => {
    console.log(`${i+1}. ID: ${q._id} | Year: ${q.examYear} | Text: ${(q.questionText || '').substring(0, 80)}...`);
  });

  await mongoose.disconnect();
}
run().catch(console.error);
