const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const all = await db.collection('questions').find({ subject: 'Biology', questionType: 'PYQ' }).toArray();
  console.log('Total Biology PYQs in DB:', all.length);

  const textMap = {};
  all.forEach(q => {
    const t = (q.questionText || '').trim().toLowerCase();
    if (!textMap[t]) {
      textMap[t] = [];
    }
    textMap[t].push(q);
  });

  console.log('Total unique normalized texts across all Biology PYQs:', Object.keys(textMap).length);
  let groupsWithDupes = 0;
  let totalDupes = 0;
  Object.values(textMap).forEach(list => {
    if (list.length > 1) {
      groupsWithDupes++;
      totalDupes += (list.length - 1);
    }
  });

  console.log('Groups containing duplicates across all:', groupsWithDupes);
  console.log('Number of duplicate documents across all:', totalDupes);

  await mongoose.disconnect();
}
run();
