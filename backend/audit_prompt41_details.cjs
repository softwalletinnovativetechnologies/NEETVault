const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const physics = await col.find({ subject: { $regex: /physics/i }, isPYQ: true }).toArray();
  const active = physics.filter(p => p.isActive && p.isPublished);

  console.log('=== 1. FIVE PLACEHOLDERS ===');
  const suffixes = ['b88b156', 'b88b159', 'b88b15c', 'b88b15f', 'b88b162'];
  for (const s of suffixes) {
    const match = physics.find(p => p._id.toString().endsWith(s));
    if (match) {
      console.log(`ID: ${match._id} | Text: "${match.questionText || match.text}" | Active: ${match.isActive}, Pub: ${match.isPublished}`);
    } else {
      console.log(`Suffix ${s}: NOT FOUND`);
    }
  }

  console.log('\n=== 2. MISSING ORIGINAL QUESTION NUMBER ===');
  const missingNum = active.filter(p => p.originalQuestionNumber === undefined || p.originalQuestionNumber === null || p.originalQuestionNumber === '');
  console.log(`Count of active records with missing originalQuestionNumber: ${missingNum.length}`);
  missingNum.forEach(m => {
    console.log(`ID: ${m._id} | Year: ${m.year} | Source: ${m.source} | Chapter: ${m.chapter} | Text: "${(m.questionText || m.text || '').substring(0, 60)}"`);
  });

  console.log('\n=== 3. 44 OPTION OVERLAP CANDIDATES ===');
  const overlapCandidates = [];
  for (const p of active) {
    if (!p.options || p.options.length < 4) continue;
    const opts = p.options.map(o => (typeof o === 'string' ? o : o.text || '').trim());
    const lowerOpts = opts.map(o => o.toLowerCase());
    const uniqueLower = new Set(lowerOpts);
    // Check if any option appears multiple times or if any option is empty / just a number / repeated
    if (uniqueLower.size < 4 || opts.some(o => !o || o.length === 0)) {
      overlapCandidates.push(p);
    }
  }
  console.log(`Total overlap / duplicate option candidates in active: ${overlapCandidates.length}`);
  overlapCandidates.forEach(p => {
    const opts = p.options.map(o => (typeof o === 'string' ? o : o.text || ''));
    console.log(`ID: ${p._id} | Text: "${(p.questionText || p.text || '').substring(0, 50)}" | Options:`, opts);
  });

  console.log('\n=== 4. CHAPTER MAPPING INVESTIGATION (Physics and Measurement) ===');
  const measurement = active.filter(p => /measurement|units/i.test(p.chapter || ''));
  console.log(`Total active questions in 'Physics and Measurement' / units: ${measurement.length}`);
  measurement.forEach((m, idx) => {
    console.log(`[${idx+1}] ID: ${m._id} | Chapter: ${m.chapter} | Text: "${(m.questionText || m.text || '').substring(0, 70)}"`);
  });

  await mongoose.disconnect();
}
run();
