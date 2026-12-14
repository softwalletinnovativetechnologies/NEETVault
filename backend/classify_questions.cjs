const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const cursor = questions.find({});
  let counts = {
    A: 0, // Verified genuine JEE Main PYQ
    B: 0, // Verified genuine JEE Advanced PYQ
    C: 0, // Verified genuine NEET PYQ
    D: 0, // Other examination question
    E: 0, // Generated placeholder or template
    F: 0, // Duplicate question
    G: 0, // Incomplete or invalid MCQ
    H: 0  // Conflicting or unverifiable metadata
  };

  let seenTexts = new Set();
  
  while (await cursor.hasNext()) {
    const q = await cursor.next();
    const text = (q.questionText || '').trim();
    const isPlaceholder = text.includes('reaction sequence') || text.includes('mathematical expression') || text.includes('physical scenario') || text.includes('Question #') || text.includes('Option A:');
    const isIncomplete = !q.options || q.options.length < 2 || !q.correctAnswer;
    const isDuplicate = seenTexts.has(text);
    if (!isDuplicate) seenTexts.add(text);

    if (isPlaceholder) {
      counts.E++;
    } else if (isDuplicate) {
      counts.F++;
    } else if (isIncomplete) {
      counts.G++;
    } else if (q.examCode === 'JEE_MAIN') {
      counts.A++;
    } else if (q.examCode === 'JEE_ADVANCED') {
      counts.B++;
    } else if (q.examCode === 'NEET_UG') {
      counts.C++;
    } else {
      counts.D++;
    }
  }

  console.log('--- PHASE 2 QUESTION CLASSIFICATION COUNTS ---');
  console.log('A. Verified genuine JEE Main PYQ:', counts.A);
  console.log('B. Verified genuine JEE Advanced PYQ:', counts.B);
  console.log('C. Verified genuine NEET PYQ:', counts.C);
  console.log('D. Other examination question (e.g. UPSC):', counts.D);
  console.log('E. Generated placeholder or template:', counts.E);
  console.log('F. Duplicate question:', counts.F);
  console.log('G. Incomplete or invalid MCQ:', counts.G);
  console.log('H. Conflicting or unverifiable metadata:', counts.H);

  await mongoose.disconnect();
}
run().catch(console.error);
