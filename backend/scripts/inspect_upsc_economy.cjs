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
      { examCode: 'UPSC_CSE' }
    ],
    $or: [
      { subject: 'Economy' },
      { subject: /economy/i }
    ]
  }).toArray();

  console.log(`Total UPSC CSE Economy records found: ${records.length}`);
  let activePub = 0;
  let dummies = 0;
  let duplicates = 0;
  let wrongSub = 0;
  const textMap = new Map();
  const uniqueGenuine = [];

  for (const q of records) {
    if (q.isActive && q.isPublished) activePub++;
    const t = q.questionText || q.text || '';
    const isDummy = /question\s*#\s*\d+/i.test(t) || /upsc\s*cse\s*20\d\d\s*(geography|polity|history|environment|economy|general studies)/i.test(t) || !t || t.length < 15;
    if (isDummy) { dummies++; continue; }

    const isOtherSub = (/history|battle of|dynasty|king|emperor|mughal|gandhi|congress|vedic|indus valley|mauryan|gupta|river|mountain|plateau|glacier|monsoon|rainfall|latitude|biodiversity|national park|wildlife sanctuary|climate change|greenhouse gas|constitutional amendment|article\s*\d+|supreme court|fundamental rights/i.test(t)) && (!/fiscal|tax|inflation|budget|gdp|bank|reserve|monetary|deficit|subvention|economy/i.test(t));
    if (isOtherSub) { wrongSub++; continue; }

    const norm = t.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!norm) continue;

    if (textMap.has(norm)) {
      duplicates++;
    } else {
      textMap.set(norm, q);
      uniqueGenuine.push(q);
    }
  }

  console.log({
    activePub,
    dummies,
    duplicates,
    wrongSub,
    uniqueGenuine: uniqueGenuine.length
  });

  await mongoose.disconnect();
}

run().catch(err => { console.error(err); process.exit(1); });
