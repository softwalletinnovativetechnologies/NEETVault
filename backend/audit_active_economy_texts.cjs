const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const docs = await col.find({ subject: 'Economy', questionType: 'PYQ', isActive: true, isPublished: true }).toArray();
  console.log('Total Active & Published Economy PYQs:', docs.length);

  docs.forEach((d, i) => {
    const textSnippet = (d.questionText || '').replace(/\s+/g, ' ').substring(0, 90);
    console.log(`[${i+1}] ID: ${d._id} | Year: ${d.examYear} | QNo: ${d.questionNumber} | Text: ${textSnippet}...`);
  });

  await mongoose.disconnect();
}

run().catch(console.error);
