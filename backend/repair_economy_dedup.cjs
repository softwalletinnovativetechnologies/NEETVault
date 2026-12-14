const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const ecoAll = await col.find({ subject: { $regex: /economy/i } }).toArray();
  console.log('Total Economy records in DB:', ecoAll.length);

  const map = {};
  ecoAll.forEach(q => {
    const text = (q.questionText || q.question || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!map[text]) {
      map[text] = [];
    }
    map[text].push(q);
  });

  console.log('Total unique normalized questions:', Object.keys(map).length);

  let kept = 0;
  let deactivated = 0;

  for (const [t, docs] of Object.entries(map)) {
    // Sort docs by having 4 options, having explanation, or created date
    docs.sort((a, b) => {
      const aOpts = (a.options && a.options.length === 4) ? 1 : 0;
      const bOpts = (b.options && b.options.length === 4) ? 1 : 0;
      if (aOpts !== bOpts) return bOpts - aOpts;
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    const best = docs[0];
    await col.updateOne(
      { _id: best._id },
      { $set: { isActive: true, isPublished: true, isPYQ: true, subject: 'Economy' } }
    );
    kept++;

    for (let i = 1; i < docs.length; i++) {
      await col.updateOne(
        { _id: docs[i]._id },
        { $set: { isActive: false, isPublished: false } }
      );
      deactivated++;
    }
  }

  console.log('Kept unique active/published:', kept);
  console.log('Deactivated duplicate records:', deactivated);

  const finalActiveEco = await col.countDocuments({
    subject: 'Economy',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true,
  });
  console.log('Final active & published Economy PYQs count in DB:', finalActiveEco);

  process.exit(0);
}

run();
