const { MongoClient } = require('mongodb');

async function run() {
  const client = new MongoClient('mongodb://localhost:27017');
  await client.connect();
  const db = client.db('neetvault');
  const col = db.collection('questions');

  const docs = await col.find({ isActive: true, subject: 'Biology', source: { $ne: 'NEETVault' } }).toArray();

  // Let's check the 10 patterns across all 426 records
  const targetPatterns = [
    { name: 'Standard test cross', regex: /test cross/i },
    { name: 'Cortisol as a steroid hormone', regex: /cortisol|steroid hormone/i },
    { name: 'Mitotic spindle nutrient', regex: /mitotic spindle/i },
    { name: 'Homologous organs', regex: /homologous organ/i },
    { name: 'Carrageen from red algae', regex: /carrageen|red algae/i },
    { name: 'C4 primary CO2 acceptor', regex: /c4.*co2 acceptor|carbon dioxide acceptor/i },
    { name: 'Hexokinase', regex: /hexokinase|glucose-6-phosphate/i },
    { name: 'DNA A-T hydrogen bonds', regex: /adenine pairs with thymine|hydrogen bonds between complementary nitrogenous bases/i },
    { name: 'Synaptic neurotransmitter receptor', regex: /synaptic|neurotransmitter|receptor/i },
    { name: 'Taxonomy genus', regex: /taxonomic category.*species|genus/i }
  ];

  console.log('=== Ten Patterns Analysis ===');
  targetPatterns.forEach((p, idx) => {
    const matches = docs.filter(d => p.regex.test(d.questionText));
    console.log(`\nPattern ${idx + 1}: ${p.name}`);
    console.log(`  Occurrences in 426 PYQs: ${matches.length}`);
    // Show sample IDs and years
    const sampleInfo = matches.slice(0, 5).map(m => `[ID: ${m._id}, Year: ${m.examYear}, Source: ${m.source}]`).join('; ');
    console.log(`  Samples: ${sampleInfo}`);
  });

  client.close();
}
run();
