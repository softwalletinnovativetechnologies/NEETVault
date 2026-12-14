const mongoose = require('mongoose');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const practiceBio = await col.find({ examCode: 'NEET_UG', subject: /biology/i, questionType: 'PRACTICE' }).toArray();
  console.log('Practice Biology count:', practiceBio.length);
  if (practiceBio.length > 0) {
    console.log('Sample practice bio:', practiceBio.slice(0, 3).map(q => ({ id: q._id, text: q.questionText, year: q.examYear })));
  }

  const unassignedBio = await col.find({ examCode: 'NEET_UG', subject: /biology/i, questionType: { $exists: false } }).toArray();
  console.log('Unassigned type Biology count:', unassignedBio.length);
  if (unassignedBio.length > 0) {
    console.log('Sample unassigned bio:', unassignedBio.slice(0, 3).map(q => ({ id: q._id, text: q.questionText, year: q.examYear })));
  }

  mongoose.disconnect();
}
run();
