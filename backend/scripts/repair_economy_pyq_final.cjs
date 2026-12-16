const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function repairEconomyPYQs() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const upscExamId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  console.log('=== PROMPT 52 — FINAL UPSC ECONOMY PYQ DATA QUALITY FIX ===');

  const backupCollName = `questions_backup_prompt52_${Date.now()}`;
  const allCandidateRecords = await db.collection('questions').find({
    $or: [
      { exam: upscExamId },
      { examCode: 'UPSC_CSE' },
      { subject: { $regex: /economy/i } }
    ]
  }).toArray();

  if (allCandidateRecords.length > 0) {
    await db.collection(backupCollName).insertMany(allCandidateRecords);
    console.log(`Backed up ${allCandidateRecords.length} records to ${backupCollName}`);
  }

  let genuineCount = 0, archivedDuplicates = 0, archivedDummies = 0, correctedWrongSubject = 0, manualReviewCount = 0;
  const textMap = new Map();

  for (const q of allCandidateRecords) {
    const text = (q.questionText || q.text || '').trim();
    const sub = (typeof q.subject === 'object' && q.subject !== null ? q.subject.name : q.subject) || '';

    const isDummy = /question\s*#\s*\d+/i.test(text) || /upsc\s*cse\s*20\d\d\s*(geography|polity|history|environment|economy|general studies)/i.test(text) || !text || text.length < 15;
    if (isDummy) {
      await db.collection('questions').updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
      archivedDummies++;
      continue;
    }

    const isHistory = /history|battle of|dynasty|king|emperor|mughal|gandhi|congress|vedic|indus valley|mauryan|gupta/i.test(text) || sub === 'History';
    const isGeo = /river|mountain|plateau|glacier|monsoon|rainfall|latitude/i.test(text) && !/fiscal|tax|inflation|budget|gdp|bank|reserve|economy/i.test(text) || sub === 'Geography';
    const isPol = /constitutional amendment|article\s*\d+|supreme court|fundamental rights|parliament/i.test(text) && !/fiscal|tax|inflation|budget|gdp|bank|reserve|economy/i.test(text) || /polity/i.test(sub);
    const isEnv = /biodiversity|national park|wildlife sanctuary|climate change|greenhouse gas/i.test(text) && !/fiscal|tax|inflation|budget|economy|gdp|bank|reserve|economy/i.test(text) || /environment|climate change|biodiversity/i.test(sub);

    if (isHistory || isGeo || isPol || isEnv) {
      let correctSub = 'Environment';
      if (isHistory) correctSub = 'History';
      else if (isGeo) correctSub = 'Geography';
      else if (isPol) correctSub = 'Polity';

      await db.collection('questions').updateOne({ _id: q._id }, { $set: { subject: correctSub, isActive: true, isPublished: true } });
      correctedWrongSubject++;
      continue;
    }

    const isEcoContent = /economy|economic|gdp|inflation|banking|rbi|sebi|fiscal|monetary|budget|tax|gst|repo|cpi|wpi|finance|rupee|capital market|niti aayog|subsidy|debt|deficit|balance of payments|fdi|fii|wto|imf|world bank|startup|msp|pds|infrastructure|disinvestment|psu|npa|bond|upi|npci|subvention|core sector|iip|pmi/i.test(text) || sub === 'Economy';

    if (!isEcoContent) { manualReviewCount++; continue; }

    const normText = text.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!normText) { manualReviewCount++; continue; }

    if (textMap.has(normText)) {
      await db.collection('questions').updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
      archivedDuplicates++;
    } else {
      textMap.set(normText, q);
      const updateData = {
        exam: upscExamId,
        examCode: 'UPSC_CSE',
        subject: 'Economy',
        isPYQ: true,
        isActive: true,
        isPublished: true
      };
      if (!q.paperCode || q.paperCode.includes('JEE') || q.paperCode.includes('NEET')) {
        updateData.paperCode = 'PRELIMS_GS1';
      }
      await db.collection('questions').updateOne({ _id: q._id }, { $set: updateData });
      genuineCount++;
    }
  }
  const finalActivePubEconomy = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Economy',
    isActive: true,
    isPublished: true
  });
  const finalSubjectCardEconomy = await db.collection('questions').countDocuments({
    subject: 'Economy',
    isActive: true,
    isPublished: true
  });
  const prelimsCount = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Economy',
    paperCode: 'PRELIMS_GS1',
    isActive: true,
    isPublished: true
  });
  const mainsCount = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Economy',
    paperCode: 'MAINS_GS3',
    isActive: true,
    isPublished: true
  });

  console.log('=== PROMPT 52 RECONCILIATION & VERIFICATION RESULTS ===');
  console.log(`- Genuine unique Economy PYQs preserved: ${genuineCount}`);
  console.log(`- Archived confirmed duplicates: ${archivedDuplicates}`);
  console.log(`- Archived confirmed dummy records: ${archivedDummies}`);
  console.log(`- Corrected wrong-subject records: ${correctedWrongSubject}`);
  console.log(`- Records requiring manual review (preserved): ${manualReviewCount}`);
  console.log(`- Final Active & Published Economy count (API filter): ${finalActivePubEconomy}`);
  console.log(`- Final Economy subject-card count: ${finalSubjectCardEconomy}`);
  console.log(`- Prelims GS1 count: ${prelimsCount}`);
  console.log(`- Mains GS3 count: ${mainsCount}`);
  console.log('Status: SUCCESS 🟢');

  await mongoose.disconnect();
}

repairEconomyPYQs().catch(err => { console.error(err); process.exit(1); });

