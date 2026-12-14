const mongoose = require('mongoose');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const allBio = await col.find({ examCode: 'NEET_UG', subject: /biology/i, questionType: 'PYQ' }).toArray();
  console.log('Total Biology PYQs:', allBio.length);

  let noRefExt = [];
  let withRefExt = [];

  allBio.forEach(q => {
    if (/\[Ref-Ext-/i.test(q.questionText || '')) {
      withRefExt.push(q);
    } else {
      noRefExt.push(q);
    }
  });

  console.log('Without Ref-Ext:', noRefExt.length);
  console.log('With Ref-Ext:', withRefExt.length);

  // Group without Ref-Ext by normalized text
  const normalize = (str) => (str || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const groups = {};
  noRefExt.forEach(q => {
    const t = normalize(q.questionText);
    if (!groups[t]) groups[t] = [];
    groups[t].push(q);
  });

  console.log('Unique base questions (no Ref-Ext):', Object.keys(groups).length);

  // Check how many have duplicates among non-Ref-Ext
  const dupGroups = Object.entries(groups).filter(([t, arr]) => arr.length > 1);
  console.log('Duplicate groups among non-Ref-Ext:', dupGroups.length);

  mongoose.disconnect();
}
run();
