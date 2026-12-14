const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const coll = db.collection('questions');
  
  const allEco = await coll.find({ subject: 'Economy', isPYQ: true, isActive: true }).toArray();
  let updatedCount = 0;
  
  for (const q of allEco) {
    const text = (q.questionText || '').toLowerCase();
    let chapter = 'Indian Economy';
    
    if (text.includes('bohr') || text.includes('physics') || text.includes('electron') || text.includes('photon') || text.includes('velocity') || text.includes('mass')) {
      await coll.updateOne({ _id: q._id }, { $set: { subject: 'Physics' } });
      continue;
    } else if (text.includes('river') || text.includes('mountain') || text.includes('glacier') || text.includes('soil') || text.includes('forest')) {
      chapter = 'Geography & Infrastructure';
    } else if (text.includes('stupa') || text.includes('history') || text.includes('king') || text.includes('dynasty') || text.includes('ancient') || text.includes('medieval') || text.includes('historical')) {
      chapter = 'Economic History & Development';
    } else if (text.includes('constitution') || text.includes('parliament') || text.includes('president') || text.includes('fundamental rights') || text.includes('amendment')) {
      chapter = 'Polity & Governance';
    } else if (text.includes('rbi') || text.includes('bank') || text.includes('monetary') || text.includes('inflation') || text.includes('repo') || text.includes('fiscal') || text.includes('budget') || text.includes('tax') || text.includes('gdp') || text.includes('economy') || text.includes('finance') || text.includes('capital')) {
      chapter = 'Banking & Monetary Policy';
    }

    await coll.updateOne({ _id: q._id }, { $set: { chapter } });
    updatedCount++;
  }

  console.log('Refined classification for Economy records:', updatedCount);
  const finalCount = await coll.countDocuments({ subject: 'Economy', isPYQ: true, isActive: true });
  console.log('Final active Economy PYQs count:', finalCount);
  process.exit(0);
}

run();
