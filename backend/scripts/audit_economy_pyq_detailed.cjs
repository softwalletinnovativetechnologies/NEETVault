const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function detailedAudit() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const upscExamId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  console.log('=== DETAILED UPSC CSE ECONOMY PYQ AUDIT (Prompt 52) ===');

  const allRecords = await db.collection('questions').find({
    $or: [
      { exam: upscExamId },
      { examCode: 'UPSC_CSE' },
      { subject: { $regex: /economy/i } },
      { 'subject.name': { $regex: /economy/i } },
      { topic: { $regex: /economy/i } },
      { chapter: { $regex: /economy/i } },
      { category: { $regex: /economy/i } }
    ]
  }).toArray();

  console.log(`Total candidate records retrieved: ${allRecords.length}`);

  let activeAndPublishedCount = 0;
  const genuineEconomy = [];
  const duplicates = [];
  const dummies = [];
  const wrongSubject = [];
  const manualReview = [];
  const textMap = new Map();

  for (const q of allRecords) {
    if (q.isActive && q.isPublished) {
      const sub = (typeof q.subject === 'object' && q.subject !== null ? q.subject.name : q.subject) || '';
      if (/economy/i.test(sub) || /economy/i.test(q.topic || '')) activeAndPublishedCount++;
    }
    const text = (q.questionText || q.text || '').trim();
    const sub = (typeof q.subject === 'object' && q.subject !== null ? q.subject.name : q.subject) || '';

    const isDummy = /question\s*#\s*\d+/i.test(text) || /upsc\s*cse\s*20\d\d\s*(geography|polity|history|environment|economy|general studies)/i.test(text) || !text || text.length < 15;
    if (isDummy) { dummies.push(q); continue; }

    const isHist = /history|battle of|dynasty|king|emperor|mughal|gandhi|congress|vedic/i.test(text) || /history/i.test(sub);
    const isGeo = /river|mountain|plateau|glacier|monsoon|rainfall|latitude/i.test(text) && !/fiscal|tax|inflation|budget|gdp|bank|reserve|economy/i.test(text) || /geography/i.test(sub);
    const isPol = /constitutional amendment|article\s*\d+|supreme court|fundamental rights|parliament/i.test(text) && !/fiscal|tax|inflation|budget|gdp|bank|reserve|economy/i.test(text) || /polity/i.test(sub);
    const isEnv = /biodiversity|national park|wildlife sanctuary|climate change|greenhouse gas/i.test(text) && !/fiscal|tax|inflation|budget|economy|gdp|bank|reserve/i.test(text) || /environment/i.test(sub);

    if ((isHist || isGeo || isPol || isEnv) && !/economy|bank|gdp|fiscal|monetary|inflation|budget|tax|finance|rupee|capital|market|insurance|rbi|sebi/i.test(text)) {
      wrongSubject.push(q);
      continue;
    }

    const isEco = /economy|economic|gdp|inflation|banking|rbi|sebi|fiscal|monetary|budget|tax|gst|repo|cpi|wpi|finance|rupee|capital market|niti aayog|subsidy|debt|deficit|balance of payments|fdi|fii|wto|imf|world bank|startup|msp|pds|infrastructure|disinvestment|psu|npa|bond|upi|npci/i.test(text) || /economy/i.test(sub);
    if (!isEco) { manualReview.push(q); continue; }

    const normText = text.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!normText) { manualReview.push(q); continue; }

    if (textMap.has(normText)) {
      duplicates.push({ duplicate: q, original: textMap.get(normText) });
    } else {
      textMap.set(normText, q);
      genuineEconomy.push(q);
    }
  }

  console.log('--- AUDIT FINDINGS ---');
  console.log(`Active & Published Count in UI: ${activeAndPublishedCount}`);
  console.log(`Genuine Unique Economy PYQs: ${genuineEconomy.length}`);
  console.log(`Confirm Duplicates: ${duplicates.length}`);
  console.log(`Confirm Dummies: ${dummies.length}`);
  console.log(`Confirm Wrong Subject: ${wrongSubject.length}`);
  console.log(`Manual Review: ${manualReview.length}`);

  await mongoose.disconnect();
}

detailedAudit().catch(err => { console.error(err); process.exit(1); });
