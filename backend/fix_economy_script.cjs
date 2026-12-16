const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

async function cleanAndClassifyEconomy() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const allEco = await col.find({ examCode: 'UPSC_CSE', subject: 'Economy', questionType: 'PYQ' }).toArray();
  console.log('Total Economy records in DB:', allEco.length);

  for (const q of allEco) {
    const text = q.questionText || '';
    const ltext = text.toLowerCase();
    const has4Opts = q.options && Array.isArray(q.options) && q.options.length === 4;
    const isMains = text.length > 300 || ltext.includes('examine') || ltext.includes('discuss') || ltext.includes('evaluate') || ltext.includes('corporate social responsibility') || ltext.includes('emotional intelligence') || ltext.includes('environmental impact') || ltext.includes('national green hydrogen mission') || ltext.includes('center-state relations') || ltext.includes('megalithic culture') || ltext.includes('radicalisation');

    let correctSub = 'Economy';
    let isActive = false;
    let isPublished = false;

    if (has4Opts && !isMains && !text.includes('UPSC CSE 2024')) {
      if (ltext.includes('bohr orbit') || ltext.includes('hydrogen atom')) {
        correctSub = 'General Science';
      } else if (ltext.includes('lion-tailed macaque') || ltext.includes('national park') || ltext.includes('carbon markets') || ltext.includes('global environment') || ltext.includes('protected areas') || ltext.includes('environment')) {
        correctSub = 'Biodiversity';
      } else if (ltext.includes('rock-cut architecture') || ltext.includes('paramita') || ltext.includes('ancient indian ports') || ltext.includes('historical places') || ltext.includes('champaran') || ltext.includes('delhi sultans') || ltext.includes('krishnadevaraya') || ltext.includes('sufi') || ltext.includes('bhakti') || ltext.includes('subsidiary alliance') || ltext.includes('servants of india') || ltext.includes('cripps mission')) {
        correctSub = 'History';
      } else if (ltext.includes('ocean currents') || ltext.includes('dharwar') || ltext.includes('geological rock system')) {
        correctSub = 'Geography';
      } else {
        correctSub = 'Economy';
      }
      isActive = true;
      isPublished = true;
    } else {
      correctSub = 'Economy';
      isActive = false;
      isPublished = false;
    }

    if (correctSub !== 'Economy') {
      isActive = true;
      isPublished = true;
    }

    await col.updateOne({ _id: q._id }, { $set: { subject: correctSub, isActive, isPublished } });
  }

  // Deduplicate active published Economy questions keeping only unique questionText
  const activeEco = await col.find({ examCode: 'UPSC_CSE', subject: 'Economy', questionType: 'PYQ', isActive: true, isPublished: true }).toArray();
  const seenTexts = new Set();
  for (const q of activeEco) {
    const normText = (q.questionText || '').trim().toLowerCase();
    if (seenTexts.has(normText)) {
      await col.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false } });
    } else {
      seenTexts.add(normText);
    }
  }

  const finalEcoCount = await col.countDocuments({ examCode: 'UPSC_CSE', subject: 'Economy', questionType: 'PYQ', isActive: true, isPublished: true });
  console.log('Final active & published Economy PYQs count:', finalEcoCount);

  const finalActiveEco = await col.find({ examCode: 'UPSC_CSE', subject: 'Economy', questionType: 'PYQ', isActive: true, isPublished: true }).toArray();
  finalActiveEco.forEach((q, i) => {
    console.log(`[${i+1}] ID: ${q._id} | Year: ${q.examYear} | Text: ${q.questionText?.substring(0, 75)}`);
  });

  process.exit(0);
}

cleanAndClassifyEconomy();




