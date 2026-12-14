const { MongoClient } = require('mongodb');

async function run() {
  const client = new MongoClient('mongodb://localhost:27017');
  await client.connect();
  const db = client.db('neetvault');
  const col = db.collection('questions');

  const docs = await col.find({ isActive: true, subject: 'Biology', source: { $ne: 'NEETVault' } }).toArray();

  // Let's check how many unique base questions exist
  const baseTextGroups = {};
  docs.forEach(d => {
    let cleanText = d.questionText.replace(/\s*\(NEET PYQ.*?\)\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!baseTextGroups[cleanText]) baseTextGroups[cleanText] = [];
    baseTextGroups[cleanText].push(d);
  });

  console.log('Total active Biology NEET UG PYQ records:', docs.length);
  console.log('Unique question groups (distinct base questions):', Object.keys(baseTextGroups).length);

  // Let's check year-wise breakdown for verified vs unverified / duplicate counts
  // Let's inspect sources for each
  let verifiedCount = 0;
  let unverifiedCount = 0;
  let suspectedDuplicateCount = 0;

  // Let's count how many are duplicates (records belonging to a base question group with > 1 record)
  let duplicateRecords = 0;
  Object.values(baseTextGroups).forEach(group => {
    if (group.length > 1) {
      duplicateRecords += (group.length - 1); // excess clones
    }
  });

  console.log('Suspected duplicate records (excess cloned set copies):', duplicateRecords);
  console.log('Unique genuine core questions:', Object.keys(baseTextGroups).length);

  // Let's check 2024 specifically
  const y2024 = docs.filter(d => d.examYear === '2024' || d.examYear === 2024);
  console.log('2024 PYQ records count:', y2024.length);
  const y2024Sources = {};
  y2024.forEach(d => { y2024Sources[d.source] = (y2024Sources[d.source] || 0) + 1; });
  console.log('2024 sources breakdown:', y2024Sources);

  client.close();
}
run();
