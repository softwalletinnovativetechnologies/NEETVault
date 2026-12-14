const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const all = await db.collection('questions').find({ subject: 'Biology', questionType: 'PYQ' }).toArray();
  const activePub = all.filter(q => q.isActive === true && q.isPublished === true);
  console.log('Active & Published count:', activePub.length);

  const textMap = {};
  activePub.forEach(q => {
    const t = (q.questionText || '').trim().toLowerCase();
    if (!textMap[t]) {
      textMap[t] = [];
    }
    textMap[t].push(q);
  });

  console.log('Unique normalized texts:', Object.keys(textMap).length);
  let groupsWithDupes = 0;
  let totalDupes = 0;
  Object.values(textMap).forEach(list => {
    if (list.length > 1) {
      groupsWithDupes++;
      totalDupes += (list.length - 1);
    }
  });

  console.log('Groups containing duplicates:', groupsWithDupes);
  console.log('Number of duplicate documents:', totalDupes);

  // Let's check placeholder vs genuine
  const placeholders = activePub.filter(q => q.questionText && (q.questionText.includes('NCERT PYQ') || q.questionText.includes('What is the primary characteristic')));
  console.log('Placeholder records:', placeholders.length);

  await mongoose.disconnect();
}
run();
