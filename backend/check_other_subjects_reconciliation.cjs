const mongoose = require('mongoose');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  for (const subj of ['Chemistry', 'Physics']) {
    const all = await col.find({ examCode: 'NEET_UG', subject: new RegExp(subj, 'i'), questionType: 'PYQ' }).toArray();
    let refExtCount = 0;
    let duplicateGroups = {};
    const normalize = (str) => (str || '').toLowerCase().replace(/\[ref-ext-[^\]]+\]/g, '').replace(/\s+/g, ' ').trim();

    all.forEach(q => {
      if (/\[Ref-Ext-/i.test(q.questionText || '')) refExtCount++;
      const norm = normalize(q.questionText);
      if (!duplicateGroups[norm]) duplicateGroups[norm] = [];
      duplicateGroups[norm].push(q._id);
    });

    const uniqueCount = Object.keys(duplicateGroups).length;
    console.log(`=== ${subj} ===`);
    console.log('Total PYQs:', all.length);
    console.log('Ref-Ext records:', refExtCount);
    console.log('Unique base texts:', uniqueCount);
  }

  mongoose.disconnect();
}
run();
