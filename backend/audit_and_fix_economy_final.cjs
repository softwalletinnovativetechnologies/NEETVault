const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const upscExamId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  console.log('=== UPSC CSE ECONOMY PYQ AUDIT & REPAIR ===');

  const allRecords = await db.collection('questions').find({
    $or: [
      { exam: upscExamId },
      { subject: { $regex: /economy/i } },
      { 'subject.name': { $regex: /economy/i } },
      { topic: { $regex: /economy/i } }
    ]
  }).toArray();

  console.log(`Total economy/exam-related records: ${allRecords.length}`);

  let totalExistingEconomyPYQs = 0;
  let prelimsCount = 0;
  let mainsCount = 0;
  let otherPaperCount = 0;
  let wrongSubjectRecords = [];
  let genuineCandidates = [];
  const textMap = new Map();
  let duplicateRecords = [];

  for (const q of allRecords) {
    const sub = (q.subject || '').toString();
    const text = (q.questionText || q.text || '').trim();
    
    const isHistory = /history|battle of|dynasty|king|emperor|mughal|gandhi|congress|vedic|indus valley|mauryan|gupta/i.test(text);
    const isEnv = (/biodiversity|national park|wildlife sanctuary|climate change|greenhouse|ozone|species/i.test(text) && !/fiscal|tax|inflation|budget|economy|gdp|bank|reserve/i.test(text));
    
    if (isHistory || isEnv) {
      wrongSubjectRecords.push(q);
      continue;
    }

    if (!/economy/i.test(sub) && !/economy/i.test(q.chapter || '') && !/economy/i.test(q.topic || '')) {
      if (!q.exam || q.exam.toString() !== upscExamId.toString()) continue;
    }

    totalExistingEconomyPYQs++;
    if (q.paperCode === 'PRELIMS_GS1') prelimsCount++;
    else if (q.paperCode === 'MAINS_GS3') mainsCount++;
    else otherPaperCount++;

    const normText = text.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!normText) continue;

    if (textMap.has(normText)) {
      duplicateRecords.push(q);
    } else {
      textMap.set(normText, q);
      genuineCandidates.push(q);
    }
  }

  console.log('\n--- AUDIT REPORT ---');
  console.log(`- Total existing Economy PYQs: ${totalExistingEconomyPYQs}`);
  console.log(`- Unique genuine Economy PYQs: ${genuineCandidates.length}`);
  console.log(`- Duplicate records: ${duplicateRecords.length}`);
  console.log(`- Wrong-subject records: ${wrongSubjectRecords.length}`);
  console.log(`- Prelims count (PRELIMS_GS1): ${prelimsCount}`);
  console.log(`- Mains count (MAINS_GS3): ${mainsCount}`);
  console.log(`- Other paper count: ${otherPaperCount}`);

  // Deactivate duplicates
  let deact = 0;
  for (const dup of duplicateRecords) {
    await db.collection('questions').updateOne({ _id: dup._id }, { $set: { isActive: false, isPublished: false } });
    deact++;
  }
  console.log(`Deactivated ${deact} duplicate records.`);

  // Update genuine records
  let updated = 0;
  for (const gen of genuineCandidates) {
    const update = {
      exam: upscExamId,
      examCode: 'UPSC_CSE',
      subject: 'Economy',
      isPYQ: true,
      isActive: true,
      isPublished: true
    };
    if (!gen.paperCode || gen.paperCode.includes('JEE') || gen.paperCode.includes('NEET')) {
      update.paperCode = gen.paperCode && gen.paperCode.includes('MAINS') ? 'MAINS_GS3' : 'PRELIMS_GS1';
    }
    await db.collection('questions').updateOne({ _id: gen._id }, { $set: update });
    updated++;
  }
  console.log(`Updated and published ${updated} unique genuine Economy PYQs.`);

  const finalApiActive = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Economy',
    isActive: true,
    isPublished: true
  });
  const finalSubjectCard = await db.collection('questions').countDocuments({
    subject: 'Economy',
    isActive: true,
    isPublished: true
  });
  const finalPrelims = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Economy',
    paperCode: 'PRELIMS_GS1',
    isActive: true,
    isPublished: true
  });
  const finalMains = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Economy',
    paperCode: 'MAINS_GS3',
    isActive: true,
    isPublished: true
  });

  console.log('\n--- FINAL VERIFICATION ---');
  console.log(`- Final Active Published Economy PYQs (API Filter): ${finalApiActive}`);
  console.log(`- Final Subject-Card Count: ${finalSubjectCard}`);
  console.log(`- Prelims Count (PRELIMS_GS1): ${finalPrelims}`);
  console.log(`- Mains Count (MAINS_GS3): ${finalMains}`);
  console.log('Status: SUCCESS 🟢');

  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
