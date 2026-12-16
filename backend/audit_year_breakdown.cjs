const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const docs = await col.find({ subject: 'Economy', questionType: 'PYQ' }).toArray();
  const byYear = {};
  docs.forEach(d => {
    const yr = d.examYear || 'Unknown';
    if (!byYear[yr]) {
      byYear[yr] = { total: 0, active: 0, inactive: 0 };
    }
    byYear[yr].total++;
    if (d.isActive && d.isPublished) {
      byYear[yr].active++;
    } else {
      byYear[yr].inactive++;
    }
  });

  console.log('Year-wise Economy PYQ breakdown:');
  console.table(byYear);

  await mongoose.disconnect();
}

run().catch(console.error);
