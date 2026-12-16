const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = await db.collection('questions').find({ subject: 'Geography' }).toArray();
  
  const textGroups = {};
  for (const q of questions) {
    const t = (q.questionText || '').trim();
    if (!textGroups[t]) {
      textGroups[t] = [];
    }
    textGroups[t].push(q);
  }
  
  for (const t of Object.keys(textGroups)) {
    const arr = textGroups[t];
    if (arr.length > 1) {
      console.log('Text:', t.substring(0, 50), 'count:', arr.length);
      arr.forEach(q => {
        console.log('   ID:', q._id, '| year:', q.year, '| qNum:', q.questionNumber, '| active:', q.isActive);
      });
    }
  }
  process.exit(0);
}

run();
