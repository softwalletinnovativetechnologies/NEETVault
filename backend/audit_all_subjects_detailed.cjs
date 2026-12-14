const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const col = mongoose.connection.db.collection('questions');

  const pipeline = [
    { $group: {
        _id: { subject: '$subject', examCode: '$examCode' },
        total: { $sum: 1 },
        published: { $sum: { $cond: [{ $and: ['$isPublished', '$isActive'] }, 1, 0] } },
        placeholders: { $sum: { $cond: [{ $regexMatch: { input: '$questionText', regex: /^UPSC CSE|UPSC Civil Services|Question #/ } }, 1, 0] } }
    }},
    { $sort: { '_id.subject': 1 } }
  ];

  const results = await col.aggregate(pipeline).toArray();
  console.log('Detailed Subject Breakdown:');
  results.forEach(r => {
    const unpubValid = r.total - r.published - r.placeholders;
    console.log(`${r._id.examCode || 'NEET_UG'} | ${r._id.subject} => Total: ${r.total}, Published: ${r.published}, Unpublished Valid: ${Math.max(0, unpubValid)}, Invalid Placeholders: ${r.placeholders}`);
  });

  process.exit(0);
}
run();
