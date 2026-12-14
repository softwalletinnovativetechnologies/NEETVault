const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function inspect() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questionsCol = db.collection('questions');

  const sample = await questionsCol.find({
    examCode: 'NEET_UG',
    questionType: 'PYQ',
    questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i },
    "options.text": { $not: /Option [A-D]/i }
  }).limit(5).toArray();

  console.log("Sample genuine PYQs:", JSON.stringify(sample, null, 2));
  await mongoose.disconnect();
}
inspect().catch(console.error);
