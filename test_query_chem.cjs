const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const query = {
    examCode: 'NEET_UG',
    subject: 'Chemistry',
    isPYQ: true,
    $and: [
      { questionText: { $not: /NEET UG Conceptual Question/i } },
      { questionText: { $not: /Advanced Option/i } },
      { questionText: { $not: /Fundamental chemical process/i } },
      { questionText: { $not: /mathematical expression/i } },
      { questionText: { $not: /reaction sequence/i } },
      { questionText: { $not: /Physical Chemistry\?/i } },
      { questionText: { $not: /Inorganic Chemistry\?/i } },
      { questionText: { $not: /Organic Chemistry\?/i } },
      { paperCode: { $not: /JEE/i } },
      { source: { $not: /JEE/i } },
      { 'options.text': { $not: /Option [A-D]/i } }
    ]
  };

  const matched = await questions.find(query).toArray();
  console.log('Filtered matching count:', matched.length);
  let byYear = {};
  matched.forEach(q => byYear[q.examYear] = (byYear[q.examYear] || 0) + 1);
  console.log('Filtered by year:', byYear);

  await mongoose.disconnect();
})();
