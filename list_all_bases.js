const { MongoClient } = require('mongodb');

async function run() {
  const client = new MongoClient('mongodb://localhost:27017');
  await client.connect();
  const db = client.db('neetvault');
  const col = db.collection('questions');

  const docs = await col.find({ isActive: true, subject: 'Biology', source: { $ne: 'NEETVault' } }).toArray();

  const baseTextGroups = {};
  docs.forEach(d => {
    let cleanText = d.questionText.replace(/\s*\(NEET PYQ.*?\)\s*$/, '').replace(/\s+/g, ' ').trim();
    if (!baseTextGroups[cleanText]) baseTextGroups[cleanText] = [];
    baseTextGroups[cleanText].push(d);
  });

  console.log(`Total unique base questions in 426 records: ${Object.keys(baseTextGroups).length}`);
  let i = 1;
  Object.entries(baseTextGroups).forEach(([text, group]) => {
    const years = [...new Set(group.map(g => g.examYear))];
    console.log(`\nBase Question ${i++}: "${text}"`);
    console.log(`  - Total records: ${group.length}`);
    console.log(`  - Assigned Years: ${years.join(', ')}`);
    console.log(`  - Sample ID: ${group[0]._id} | Source: ${group[0].source}`);
  });

  client.close();
}
run();
