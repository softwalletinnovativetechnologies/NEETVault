const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const allEconomyAliases = await col.find({
    $or: [
      { subject: { $regex: /economy/i } },
      { subject: { $regex: /economics/i } },
      { subject: { $regex: /gs\s*3/i } },
      { subject: { $regex: /general studies.*iii/i } }
    ],
    isPYQ: true
  }).toArray();

  console.log('Total PYQs across Economy aliases:', allEconomyAliases.length);

  const map = {};
  allEconomyAliases.forEach(q => {
    const text = (q.questionText || q.question || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!map[text]) {
      map[text] = [];
    }
    map[text].push(q);
  });

  console.log('Unique normalized PYQs across Economy aliases:', Object.keys(map).length);

  let kept = 0;
  let deactivated = 0;

  for (const [t, docs] of Object.entries(map)) {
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

  console.log('Kept unique active/published across aliases:', kept);
  console.log('Deactivated duplicate/alias records:', deactivated);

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
