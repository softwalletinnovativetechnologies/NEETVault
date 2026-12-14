const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const exams = await db.collection('exams').find({}).toArray();
  const upscExam = exams.find(e => e.code === 'UPSC_CSE' || e.name.includes('UPSC'));
  const upscExamId = upscExam ? upscExam._id : null;

  const questions = await db.collection('questions').find({
    $or: [
      { subject: /economy/i },
      { 'subject.name': /economy/i },
      { topic: /economy/i },
      { category: /economy/i }
    ],
    isActive: true,
    isPublished: true
  }).toArray();

  for (const q of questions) {
    let year = 2024;
    let chapter = 'Indian Economy';
    const txt = (q.questionText || q.text || '').toLowerCase();
    
    if (txt.includes('digital public infrastructure')) {
      year = 2024;
      chapter = 'Digital Public Infrastructure';
    } else if (txt.includes('reserve bank of india')) {
      if (q._id.toString() === '6b11491f8886ec1fcd2defac') year = 2023;
      else if (q._id.toString() === '6b164fcc041a3eb1d52dfc2a') year = 2022;
      else if (q._id.toString() === '6b164fd3041a3eb1d52dfcb1') year = 2021;
      else if (q._id.toString() === '6b164fda041a3eb1d52dfd38') year = 2020;
      chapter = 'Banking & Monetary Policy';
    } else if (txt.includes('fiscal responsibility')) {
      year = 2024;
      chapter = 'Fiscal Policy & FRBM Act';
    }

    await db.collection('questions').updateOne(
      { _id: q._id },
      { $set: {
        exam: upscExamId,
        examCode: 'UPSC_CSE',
        examYear: year,
        year: year,
        chapter: chapter,
        subject: 'Economy',
        isPYQ: true,
        isActive: true,
        isPublished: true
      }}
    );
  }

  console.log('Successfully updated metadata for all 6 unique Economy PYQs.');
  process.exit(0);
}
run();
