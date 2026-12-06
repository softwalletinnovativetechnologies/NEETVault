import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  
  const test = await db.collection('tests').findOne({ title: 'Mock Test 1' });
  if (!test) {
    console.log('Mock Test 1 not found in tests collection');
    process.exit(0);
  }

  console.log('Found Mock Test 1:', test._id, 'Questions count:', test.questions?.length);
  for (let idx = 0; idx < (test.questions || []).length; idx++) {
    const qId = test.questions[idx];
    const q = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId(qId) });
    if (!q) {
      console.log(`  Q${idx+1} (${qId}): NOT FOUND`);
    } else {
      console.log(`  Q${idx+1} (${qId}): text='${(q.questionText || q.text || '').substring(0, 40)}', options=${JSON.stringify(q.options)}`);
    }
  }

  process.exit(0);
}

check().catch(err => {
  console.error(err);
  process.exit(1);
});
