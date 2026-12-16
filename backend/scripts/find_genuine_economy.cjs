const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const all = await db.collection('questions').find({}).toArray();
  console.log(`Total questions in DB: ${all.length}`);

  let ecoList = [];
  for (const q of all) {
    const t = q.questionText || q.text || '';
    const isEcoContent = /economy|economic|gdp|inflation|banking|rbi|sebi|fiscal|monetary|budget|tax|gst|repo|cpi|wpi|finance|rupee|capital market|niti aayog|subsidy|debt|deficit|balance of payments|fdi|fii|wto|imf|world bank|startup|msp|pds|infrastructure|disinvestment|psu|npa|bond|upi|npci|subvention|core sector|iip|pmi/i.test(t);
    const isDummy = /question\s*#\s*\d+/i.test(t) || /upsc\s*cse\s*20\d\d\s*(geography|polity|history|environment|economy|general studies)/i.test(t) || !t || t.length < 15;
    const isOtherSubject = (/history|battle of|dynasty|king|emperor|mughal|gandhi|congress|vedic|indus valley|mauryan|gupta|river|mountain|plateau|glacier|monsoon|rainfall|latitude|biodiversity|national park|wildlife sanctuary|climate change|greenhouse gas|constitutional amendment|article\s*\d+|supreme court|fundamental rights/i.test(t)) && (!/fiscal|tax|inflation|budget|gdp|bank|reserve|monetary|deficit|subvention|economy/i.test(t));

    if (isEcoContent && !isDummy && !isOtherSubject) {
      ecoList.push(q);
    }
  }

  console.log(`Total genuine economy questions found across all records: ${ecoList.length}`);

  // Deduplicate by normalized text
  const textMap = new Map();
  const uniqueEco = [];
  const duplicates = [];

  for (const q of ecoList) {
    const norm = (q.questionText || q.text || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!norm) continue;
    if (textMap.has(norm)) {
      duplicates.push(q);
    } else {
      textMap.set(norm, q);
      uniqueEco.push(q);
    }
  }

  console.log(`Unique genuine economy questions: ${uniqueEco.length}`);
  console.log(`Duplicate economy records: ${duplicates.length}`);

  const byYear = {};
  for (const q of uniqueEco) {
    const yr = q.examYear || q.year || 'Unknown';
    byYear[yr] = (byYear[yr] || 0) + 1;
  }
  console.log('Breakdown by year:', byYear);

  await mongoose.disconnect();
}

run().catch(err => { console.error(err); process.exit(1); });
