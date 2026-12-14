const { MongoClient } = require('mongodb');

async function run() {
  const client = new MongoClient('mongodb://localhost:27017');
  await client.connect();
  const db = client.db('neetvault');
  const col = db.collection('questions');

  const docs = await col.find({ isActive: true, subject: 'Biology', source: { $ne: 'NEETVault' } }).toArray();
  console.log('Total active PYQ records:', docs.length);

  // Group by exact normalized question text
  const textGroups = {};
  docs.forEach(d => {
    const normText = d.questionText.replace(/\s+/g, ' ').trim().toLowerCase();
    if (!textGroups[normText]) textGroups[normText] = [];
    textGroups[normText].push(d);
  });

  console.log('Unique normalized question text groups:', Object.keys(textGroups).length);

  let duplicateGroupsCount = 0;
  Object.entries(textGroups).forEach(([text, group]) => {
    if (group.length > 1) {
      duplicateGroupsCount++;
      // Check if they differ in year or source or options
      const years = [...new Set(group.map(g => g.examYear))];
      const sources = [...new Set(group.map(g => g.source))];
      // console.log(`Duplicate Group: "${text.substring(0, 50)}..." Count: ${group.length}, Years: ${years}, Sources: ${sources}`);
    }
  });
  console.log('Number of question text groups with > 1 record:', duplicateGroupsCount);

  // Let's inspect how many unique questions exist if we strip out set/year clones
  // Notice that many questions have titles like "Which of the following represents a standard test cross? (NEET PYQ 2024 - Set 4)"
  // Let's clean the question text by removing "(NEET PYQ ...)" suffix to see the base question text!
  
  const baseTextGroups = {};
  docs.forEach(d => {
    let cleanText = d.questionText.replace(/\s*\(NEET PYQ.*?\)\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!baseTextGroups[cleanText]) baseTextGroups[cleanText] = [];
    baseTextGroups[cleanText].push(d);
  });

  console.log('Unique base question text groups (after stripping PYQ set labels):', Object.keys(baseTextGroups).length);

  let baseDuplicates = 0;
  Object.entries(baseTextGroups).forEach(([text, group]) => {
    if (group.length > 1) {
      baseDuplicates++;
      const years = [...new Set(group.map(g => g.examYear))];
      // If years are different, that's cross-year assignment!
      if (years.length > 1) {
        // console.log(`Cross-year duplicate group: "${text.substring(0, 60)}" Years: ${years} Count: ${group.length}`);
      }
    }
  });
  console.log('Base text groups with > 1 record:', baseDuplicates);

  // Let's analyze authenticity classification for the 426 records
  // Criteria:
  // 1. Officially verified with identifiable source evidence: e.g. source is "NEET 2024 Official Paper - Biology" (26), etc.
  // Wait, let's check what sources exist in the 426 records and their counts:
  const sourceCounts = {};
  docs.forEach(d => {
    sourceCounts[d.source] = (sourceCounts[d.source] || 0) + 1;
  });
  console.log('Source distribution in 426 records:', sourceCounts);

  // Let's check year distribution
  const yearCounts = {};
  docs.forEach(d => {
    yearCounts[d.examYear] = (yearCounts[d.examYear] || 0) + 1;
  });
  console.log('Year distribution in 426 records:', yearCounts);

  client.close();
}
run();
