const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function auditEconomyPYQs() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(mongoUri);
  const db = mongoose.connection.db;

  const upscExamId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  console.log('==================================================');
  console.log('AUDITING UPSC CSE ECONOMY PYQs (Exam ID: 6b0d5823834e17bad85e2225)');
  console.log('==================================================');

  // Find all records matching exam: upscExamId or subject/topic related to economy or subject === 'Economy'
  const allEcoRecords = await db.collection('questions').find({
    $or: [
      { exam: upscExamId },
      { subject: { $regex: /economy/i } },
      { 'subject.name': { $regex: /economy/i } },
      { topic: { $regex: /economy/i } },
      { category: { $regex: /economy/i } }
    ]
  }).toArray();

  console.log(`Total economy-related records found in DB: ${allEcoRecords.length}`);

  let totalExistingEconomyPYQs = 0;
  let prelimsCount = 0;
  let mainsCount = 0;
  let otherPaperCount = 0;
  let duplicateMap = {};
  let wrongSubjectRecords = [];
  let genuineRecords = [];

  for (const q of allEcoRecords) {
    const sub = (q.subject || '').toString();
    const isEco = /economy/i.test(sub) || /economy/i.test(q.chapter || '') || /economy/i.test(q.topic || '');
    
    // Check if it's actually History or something else
    if (/history|polity|geography|environment|physics|chemistry|biology|science/i.test(sub) && !/economy/i.test(sub)) {
      wrongSubjectRecords.push(q);
      continue;
    }

    if (!isEco) {
      wrongSubjectRecords.push(q);
      continue;
    }

    totalExistingEconomyPYQs++;

    if (q.paperCode === 'PRELIMS_GS1') {
      prelimsCount++;
    } else if (q.paperCode === 'MAINS_GS3') {
      mainsCount++;
    } else {
      otherPaperCount++;
    }

    // Normalize question text for duplicate detection
    const normalizedText = (q.questionText || q.text || '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .trim();

    if (normalizedText) {
      if (!duplicateMap[normalizedText]) {
        duplicateMap[normalizedText] = [];
      }
      duplicateMap[normalizedText].push(q);
    }
  }

  let duplicateRecords = [];
  let uniqueGenuineEconomyPYQs = 0;

  for (const [normText, group] of Object.entries(duplicateMap)) {
    if (group.length > 1) {
      // Keep one (preferably active, published, complete options), mark rest as duplicates
      // Sort group: active first, published first, has options first
      group.sort((a, b) => {
        const aScore = (a.isActive ? 2 : 0) + (a.isPublished ? 2 : 0) + ((a.options && a.options.length >= 4) ? 2 : 0);
        const bScore = (b.isActive ? 2 : 0) + (b.isPublished ? 2 : 0) + ((b.options && b.options.length >= 4) ? 2 : 0);
        return bScore - aScore;
      });
      uniqueGenuineEconomyPYQs++;
      for (let i = 1; i < group.length; i++) {
        duplicateRecords.push(group[i]);
      }
    } else {
      uniqueGenuineEconomyPYQs++;
    }
  }

  console.log('\n--- AUDIT REPORT SUMMARY ---');
  console.log(`- Total existing Economy PYQs: ${totalExistingEconomyPYQs}`);
  console.log(`- Unique genuine Economy PYQs: ${uniqueGenuineEconomyPYQs}`);
  console.log(`- Duplicate records: ${duplicateRecords.length}`);
  console.log(`- Wrong-subject records (e.g. History/others miscategorized): ${wrongSubjectRecords.length}`);
  console.log(`- Prelims count (PRELIMS_GS1): ${prelimsCount}`);
  console.log(`- Mains count (MAINS_GS3): ${mainsCount}`);
  console.log(`- Other paper code count: ${otherPaperCount}`);

  if (wrongSubjectRecords.length > 0) {
    console.log('\nSample wrong-subject records:');
    wrongSubjectRecords.slice(0, 5).forEach(r => {
      console.log(`  ID: ${r._id} | Subject: ${r.subject} | Text: ${(r.questionText || '').substring(0, 60)}...`);
    });
  }

  if (duplicateRecords.length > 0) {
    console.log('\nSample duplicate records:');
    duplicateRecords.slice(0, 5).forEach(r => {
      console.log(`  ID: ${r._id} | Subject: ${r.subject} | Active: ${r.isActive} | Text: ${(r.questionText || '').substring(0, 60)}...`);
    });
  }

  // Check API count simulation: questions where examCode === 'UPSC_CSE' && subject === 'Economy' && isActive === true (or matching API filter)
  const apiActiveCount = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Economy',
    isActive: true,
    isPublished: true
  });

  const subjectCardCount = await db.collection('questions').countDocuments({
    $or: [{ subject: 'Economy' }, { subject: /economy/i }],
    isActive: true,
    isPublished: true
  });

  console.log(`\n- API active Economy PYQ count (examCode: UPSC_CSE, subject: Economy, isActive: true, isPublished: true): ${apiActiveCount}`);
  console.log(`- Subject-card count matching Economy regex/string: ${subjectCardCount}`);

  await mongoose.disconnect();
}

auditEconomyPYQs().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
