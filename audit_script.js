
const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const all = await db.collection('questions').find({ subject: 'Biology', questionType: 'PYQ' }).toArray();
  const activePub = all.filter(q => q.isActive === true && q.isPublished === true);
  console.log('Active & Published count:', activePub.length);

  const phIds = new Set();
  activePub.forEach(q => {
    if (q.questionText && (q.questionText.includes('NCERT PYQ') || q.questionText.includes('What is the primary characteristic'))) {
      phIds.add(q._id.toString());
    }
  });
  console.log('Placeholder count in activePub:', phIds.size);
  console.log('Remaining activePub:', remaining.length);

  // Let's check duplicate groups in activePub
  const textMap = {};
  activePub.forEach(q => {
    const t = (q.questionText || '').trim().toLowerCase();
    textMap[t].push(q._id.toString());
  });

  let totalGroups = Object.keys(textMap).length;
  let groupsWithDupes = 0;
  let totalDupes = 0;
  Object.values(textMap).forEach(ids => {
    if (ids.length > 1) {
      groupsWithDupes++;
      totalDupes += (ids.length - 1);
    }
  });

  console.log('Total unique normalized groups (activePub):', totalGroups);
  console.log('Groups containing duplicates:', groupsWithDupes);
  console.log('Number of duplicate documents:', totalDupes);

  // Let's also check all documents in DB for Biology PYQ
  console.log('Total Biology PYQ documents in DB:', all.length);

  await mongoose.disconnect();
}
run();
