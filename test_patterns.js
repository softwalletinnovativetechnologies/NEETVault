const { MongoClient } = require('mongodb');
async function run() {
  const client = new MongoClient('mongodb://localhost:27017');
  await client.connect();
  const db = client.db('neetvault');
  const col = db.collection('questions');
  
  const docs = await col.find({ isActive: true, subject: 'Biology', source: { $ne: 'NEETVault' } }).toArray();
  console.log('Total docs:', docs.length);

  // Let's also fetch ALL active biology including NEETVault to see if patterns appear there too
  const allBio = await col.find({ isActive: true, subject: 'Biology' }).toArray();
  
  const patterns = [
    { name: 'Standard test cross', regex: /test cross/i },
    { name: 'Cortisol as a steroid hormone', regex: /cortisol|steroid hormone/i },
    { name: 'Mitotic spindle nutrient', regex: /mitotic spindle|spindle apparatus|colchicine/i },
    { name: 'Homologous organs', regex: /homologous organ/i },
    { name: 'Carrageen from red algae', regex: /carrageen|red algae|rhodophyceae/i },
    { name: 'C4 primary CO2 acceptor', regex: /c4|co2 acceptor|phosphoenolpyruvate|pepcase/i },
    { name: 'Hexokinase', regex: /hexokinase/i },
    { name: 'DNA A-T hydrogen bonds', regex: /hydrogen bond|adenine|thymine|at /i },
    { name: 'Synaptic neurotransmitter receptor', regex: /synaptic|neurotransmitter|receptor/i },
    { name: 'Taxonomy genus', regex: /genus|taxonomic category|taxonomy/i }
  ];
  
  patterns.forEach((pat, idx) => {
    console.log(`\n=== Pattern ${idx + 1}: ${pat.name} (${pat.regex}) ===`);
    const matches = allBio.filter(d => pat.regex.test(d.questionText) || (d.options && d.options.some(o => pat.regex.test(o))));
    console.log(`Found ${matches.length} matches in all 926 biology records (and ${matches.filter(m => m.source !== 'NEETVault').length} in 426 PYQs):`);
    matches.forEach(m => {
      console.log(`  - [ID: ${m._id}] [Year: ${m.examYear}] [Source: ${m.source}] Q: ${m.questionText.substring(0, 90)}...`);
    });
  });

  client.close();
}
run();
