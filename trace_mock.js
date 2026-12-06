import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const tests = await db.collection('mocktests').find({}).toArray();
  console.log('Total mocktests in db:', tests.length);
  for (const t of tests) {
    console.log('Test ID:', t._id, 'Title:', t.title, 'Questions count:', t.questions?.length);
    if (t.questions && t.questions.length > 0) {
      for (let idx = 0; idx < t.questions.length; idx++) {
        const qId = t.questions[idx];
        const q = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId(qId) });
        if (!q) {
          console.log(`  Q${idx+1} (${qId}): NOT FOUND IN DB`);
        } else {
          console.log(`  Q${idx+1} (${qId}): text='${(q.questionText || q.text || '').substring(0, 50)}', options count=${q.options?.length}, sample opt='${JSON.stringify(q.options?.[0])}'`);
        }
      }
    }
  }

  // Also check 'tests' collection just in case
  const legacyTests = await db.collection('tests').find({}).toArray();
  console.log('Total legacy tests in db:', legacyTests.length);
  for (const t of legacyTests) {
    console.log('Legacy Test ID:', t._id, 'Title:', t.title, 'Questions count:', t.questions?.length);
  }

  process.exit(0);
}

check().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
