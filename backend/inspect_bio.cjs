const mongoose = require('mongoose');
async function inspect() {
  await mongoose.connect('mongodb://127.0.0.1:27017/neetvault');
  const col = mongoose.connection.db.collection('questions');
  const bioPyqs = await col.find({ examCode: 'NEET_UG', subject: 'Biology', questionType: 'PYQ' }).toArray();
  
  console.log('--- Sample 3 Genuine/Other ---');
  let count = 0;
  for (const q of bioPyqs) {
    if (!q.questionText.includes('What is the primary characteristic') && !q.questionText.includes('Authentic Previous Year Question')) {
      console.log('ID:', q._id, 'Year:', q.examYear, 'Text:', q.questionText);
      count++;
      if (count >= 3) break;
    }
  }

  console.log('--- Sample 3 Fabricated ---');
  count = 0;
  for (const q of bioPyqs) {
    if (q.questionText.includes('What is the primary characteristic')) {
      console.log('ID:', q._id, 'Year:', q.examYear, 'Text:', q.questionText);
      count++;
      if (count >= 3) break;
    }
  }
  mongoose.disconnect();
}
inspect();
