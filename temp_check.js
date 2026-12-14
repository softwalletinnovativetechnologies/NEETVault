
const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const allBio = await db.collection('questions').find({ subject: 'Biology', questionType: 'PYQ' }).toArray();
  const activePublished = allBio.filter(q => q.isActive === true && q.isPublished === true);
  console.log('Active & Published count:', activePublished.length);

  const placeholders = activePublished.filter(q => q.questionText && q.questionText.includes('NCERT PYQ'));
  console.log('Placeholder in active published:', placeholders.length);

  console.log('Remaining active published:', remaining.length);

  // Let's inspect sources and text patterns of activePublished
  const sources = {};
  activePublished.forEach(q => {
    sources[q.source] = (sources[q.source] || 0) + 1;
  });
  console.log('Sources distribution:', sources);

  // Let's check prompt 32 and prompt 33 files in docs/verification or similar
  await mongoose.disconnect();
}
run();
