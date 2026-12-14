
const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/neetvault').then(async () => {
  const db = mongoose.connection.db;
  const all = await db.collection('questions').find({ subject: 'Biology', questionType: 'PYQ' }).toArray();
  const activePub = all.filter(q => q.isActive && q.isPublished);

  const textMap = {};
  activePub.forEach(q => {
    const t = (q.questionText || '').trim().toLowerCase();
      textMap[t] = [];
    }
    textMap[t].push(q);
  });

  console.log('Unique normalized texts in activePub:', Object.keys(textMap).length);
  let dupeGroups = 0;
  let dupeDocs = 0;
  let nonDupeUnique = 0;
  Object.values(textMap).forEach(list => {
    if (list.length > 1) {
      dupeGroups++;
      dupeDocs += (list.length - 1);
    } else {
      nonDupeUnique++;
    }
  });
  console.log('Dupe groups:', dupeGroups);
  console.log('Dupe documents:', dupeDocs);
  console.log('Unique non-dupe texts:', nonDupeUnique);

  await mongoose.disconnect();
});
