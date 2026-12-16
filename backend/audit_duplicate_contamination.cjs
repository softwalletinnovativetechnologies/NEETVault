const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const allActive = await col.find({ subject: 'Economy', questionType: 'PYQ', isActive: true, isPublished: true }).toArray();
  console.log('Total Active Economy PYQs:', allActive.length);

  // Group by questionText (ignoring trailing whitespace or bracket suffixes)
  const groups = {};
  allActive.forEach(d => {
    // clean text of any appended "[Exam Year: ...]"
    let cleanText = (d.questionText || '').replace(/\[Exam Year:\s*\d+\]/g, '').trim();
    if (!groups[cleanText]) {
      groups[cleanText] = [];
    }
    groups[cleanText].push({
      id: d._id,
      year: d.examYear,
      qNo: d.questionNumber,
      source: d.source,
      text: d.questionText
    });
  });

  console.log('Unique normalized text groups:', Object.keys(groups).length);
  Object.entries(groups).forEach(([txt, arr], idx) => {
    console.log(`\nGroup ${idx+1} (Count: ${arr.length}):`);
    console.log('   Text preview:', txt.substring(0, 70) + '...');
    arr.forEach(item => {
      console.log(`      - ID: ${item.id} | Year: ${item.year} | QNo: ${item.qNo} | Source: ${item.source}`);
    });
  });

  await mongoose.disconnect();
}

run().catch(console.error);
