const { MongoClient } = require('mongodb');

async function run() {
  const client = new MongoClient('mongodb://localhost:27017');
  await client.connect();
  const db = client.db('neetvault');
  const col = db.collection('questions');

  const docs = await col.find({ isActive: true, subject: 'Biology', source: { $ne: 'NEETVault' } }).toArray();

  const baseTextGroups = {};
  docs.forEach(d => {
    let cleanText = d.questionText.replace(/\s*\(NEET PYQ.*?\)\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!baseTextGroups[cleanText]) baseTextGroups[cleanText] = [];
    baseTextGroups[cleanText].push(d);
  });

  console.log('=== Base text groups with > 1 record (Cross-year / multi-set clones) ===');
  Object.entries(baseTextGroups).forEach(([text, group], idx) => {
    if (group.length > 1) {
      console.log(`\nGroup ${idx + 1}: Base Question: "${text}" (Total records: ${group.length})`);
      group.forEach(g => {
        console.log(`   - ID: ${g._id} | Year: ${g.examYear} | Source: ${g.source} | Full Q: ${g.questionText}`);
      });
    }
  });

  client.close();
}
run();
