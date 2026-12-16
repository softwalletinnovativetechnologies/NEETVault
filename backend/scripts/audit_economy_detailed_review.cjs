const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const upscExamId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  const records = await db.collection('questions').find({
    $or: [
      { exam: upscExamId },
      { examCode: 'UPSC_CSE' },
      { subject: 'Economy' }
    ]
  }).toArray();

  console.log(`Total candidate records for UPSC / Economy audit: ${records.length}`);

  let genuine = [];
  let duplicates = [];
  let dummies = [];
  let wrongSubject = [];
  let manualReview = [];

  const textMap = new Map();

  for (const q of records) {
    const t = (q.questionText || q.text || '').trim();
    const sub = (typeof q.subject === 'object' && q.subject !== null ? q.subject.name : q.subject) || '';

    // 1. Dummy check
    const isDummy = /question\s*#\s*\d+/i.test(t) || /upsc\s*cse\s*20\d\d\s*(geography|polity|history|environment|economy|general studies)/i.test(t) || !t || t.length < 15;
    if (isDummy) {
      dummies.push(q);
      continue;
    }

    // 2. Wrong subject check
    const isHist = /history|battle of|dynasty|king|emperor|mughal|gandhi|congress|vedic|indus valley|mauryan|gupta/i.test(t) || (sub === 'History');
    const isGeo = /river|mountain|plateau|glacier|monsoon|rainfall|latitude/i.test(t) && !/fiscal|tax|inflation|budget|gdp|bank|reserve|economy/i.test(t) || (sub === 'Geography');
    const isPol = /constitutional amendment|article\s*\d+|supreme court|fundamental rights|parliament/i.test(t) && !/fiscal|tax|inflation|budget|gdp|bank|reserve|economy/i.test(t) || /polity/i.test(sub);
    const isEnv = /biodiversity|national park|wildlife sanctuary|climate change|greenhouse gas/i.test(t) && !/fiscal|tax|inflation|budget|economy|gdp|bank|reserve|economy/i.test(t) || /environment|climate change|biodiversity/i.test(sub);

    if (isHist || isGeo || isPol || isEnv) {
      wrongSubject.push(q);
      continue;
    }

    // 3. Economy content check
    const isEcoContent = /economy|economic|gdp|inflation|banking|rbi|sebi|fiscal|monetary|budget|tax|gst|repo|cpi|wpi|finance|rupee|capital market|niti aayog|subsidy|debt|deficit|balance of payments|fdi|fii|wto|imf|world bank|startup|msp|pds|infrastructure|disinvestment|psu|npa|bond|upi|npci|subvention|core sector|iip|pmi/i.test(t) || sub === 'Economy';

    if (!isEcoContent) {
      manualReview.push(q);
      continue;
    }

    // 4. Duplicate check via normalized text
    const norm = t.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!norm) {
      manualReview.push(q);
      continue;
    }

    if (textMap.has(norm)) {
      duplicates.push({ duplicate: q, original: textMap.get(norm) });
    } else {
      textMap.set(norm, q);
      genuine.push(q);
    }
  }

  console.log('==================================================');
  console.log('AUDIT FINDINGS & CLASSIFICATION');
  console.log('==================================================');
  console.log(`- Genuine Unique Economy PYQs: ${genuine.length}`);
  console.log(`- Confirmed Duplicates (to archive): ${duplicates.length}`);
  console.log(`- Confirmed Dummies / Placeholders (to archive): ${dummies.length}`);
  console.log(`- Confirmed Wrong-Subject records: ${wrongSubject.length}`);
  console.log(`- Records requiring manual review: ${manualReview.length}`);
  console.log('==================================================');

  await mongoose.disconnect();
}

run().catch(err => { console.error(err); process.exit(1); });
