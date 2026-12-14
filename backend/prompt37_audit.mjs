import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), 'backend', '.env') });

async function runPrompt37Audit() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  console.log("=== PROMPT 37: ACTUAL CHEMISTRY PYQ DATABASE COUNT VERIFICATION ===");
  console.log("Database name:", db.databaseName);

  const publishedRecords = await questions.find({
    examCode: 'NEET_UG',
    subject: 'Chemistry',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true
  }).toArray();

  console.log(`\nFound ${publishedRecords.length} published NEET UG Chemistry PYQs.`);
  
  const textMap = {};
  const textAndOptionsMap = {};

  for (const r of publishedRecords) {
    const txt = (r.questionText || '').trim();
    if (!textMap[txt]) textMap[txt] = [];
    textMap[txt].push({ id: r._id, questionNumber: r.questionNumber, yr: r.examYear, ch: r.chapter });

    const optStr = JSON.stringify((r.options || []).map(o => ({ label: o.label, text: (o.text || '').trim() })));
    const textOptKey = txt + '|||' + optStr;
    if (!textAndOptionsMap[textOptKey]) textAndOptionsMap[textOptKey] = [];
    textAndOptionsMap[textOptKey].push({ id: r._id, questionNumber: r.questionNumber, yr: r.examYear, ch: r.chapter });

    console.log(`ID: ${r._id} | Q#:${r.questionNumber} | Yr:${r.examYear} | Ch:${r.chapter} | Exam:${r.examCode} | Act:${r.isActive} | Pub:${r.isPublished} | Text: ${txt.slice(0, 60)}...`);
  }

  console.log("\nDistinct normalized question texts among 48 published records:", Object.keys(textMap).length);
  
  const dupTexts = Object.entries(textMap).filter(([t, arr]) => arr.length > 1);
  console.log("Duplicate question-text groups:", dupTexts.length);
  for (const [txt, arr] of dupTexts) {
    console.log(`  Text: "${txt.slice(0, 60)}..." (Count: ${arr.length})`);
    arr.forEach(x => console.log(`    - ID: ${x.id}, Q#:${x.questionNumber}, Yr:${x.yr}, Ch:${x.ch}`));
  }

  const dupTextOpts = Object.entries(textAndOptionsMap).filter(([k, arr]) => arr.length > 1);
  console.log("Duplicate question-text plus options groups:", dupTextOpts.length);
  for (const [k, arr] of dupTextOpts) {
    const txt = k.split('|||')[0];
    console.log(`  Text+Opts: "${txt.slice(0, 60)}..." (Count: ${arr.length})`);
    arr.forEach(x => console.log(`    - ID: ${x.id}, Q#:${x.questionNumber}, Yr:${x.yr}, Ch:${x.ch}`));
  }

  await mongoose.disconnect();
}

runPrompt37Audit().catch(err => {
  console.error("Error in Prompt 37 audit:", err);
  process.exit(1);
});
