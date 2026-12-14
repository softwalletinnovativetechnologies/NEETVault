const mongoose = require('mongoose');
async function inspectTrimmedDuplicates() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const Question = mongoose.connection.db.collection('questions');
  
  const pyqs = await Question.find({ subject: 'Chemistry', questionType: 'PYQ' }).toArray();
  const textMap = {};
  pyqs.forEach(p => {
    const txt = (p.questionText || '').trim();
    if (!textMap[txt]) {
      textMap[txt] = [];
    }
    textMap[txt].push({ id: p._id, source: p.source, year: p.examYear });
  });

  const duplicates = Object.entries(textMap).filter(([txt, items]) => items.length > 1);
  console.log('Distinct text duplicates count:', duplicates.length);
  if (duplicates.length > 0) {
    console.log('Sample duplicate text:', duplicates[0][0]);
    console.log('Occurrences:', duplicates[0][1]);
  }

  await mongoose.disconnect();
}
inspectTrimmedDuplicates();
