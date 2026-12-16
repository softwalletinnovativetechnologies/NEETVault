import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  // 1. Deactivate Mains questions
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    paperCode: /MAINS/i
  }, { $set: { isActive: false, isPublished: false } });

  // 2. Deactivate placeholder questions ("UPSC CSE YYYY Polity Question #N")
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionText: /^UPSC CSE \d{4} Polity Question #\d+$/i
  }, { $set: { isActive: false, isPublished: false } });

  // 3. Instead of 75 placeholder questions, what authentic questions do we have or how many unique questions?
  // Let's check how History or Economy handled PYQs.
  // In History, there are 288 records (some duplicated across years). But wait, for Polity, the prompt states:
  // "1. The identical Fundamental Rights / Article 359 question appears repeatedly under UPSC CSE 2020, 2021, 2022, 2023 and 2024.
  //  2. Multiple different question numbers have identical question text and options.
  //  3. A descriptive Mains question about parliamentary committees appears in the Prelims Polity PYQ list.
  //  4. The displayed count of 77 does not represent 77 unique, authentic Prelims questions."
  // Wait, let's see what other Polity questions exist in DB (including inactive ones or other collections).
  
  const allPolity = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }).toArray();

  console.log('Total Polity records in DB:', allPolity.length);
  const textCounts = {};
  allPolity.forEach(q => {
    const t = (q.questionText || '').trim();
    if (!textCounts[t]) textCounts[t] = [];
    textCounts[t].push(q);
  });

  console.log('Distinct question text groups for Polity:', Object.keys(textCounts).length);
  Object.entries(textCounts).forEach(([txt, list], i) => {
    if (!txt.startsWith('UPSC CSE')) {
      console.log(`[Authentic Group ${i+1}] count: ${list.length}, text: ${txt.substring(0, 60)}...`);
      list.forEach(q => {
        console.log(`   - id: ${q._id}, year: ${q.examYear}, num: ${q.questionNumber}, active: ${q.isActive}, source: ${q.source}`);
      });
    }
  });

  process.exit(0);
}
run();
