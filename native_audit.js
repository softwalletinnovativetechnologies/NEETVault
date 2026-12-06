import { MongoClient } from 'mongodb';

async function run() {
  const client = new MongoClient('mongodb://localhost:27017');
  try {
    await client.connect();
    const db = client.db('neetvault');
    console.log('Connected to neetvault DB');

    const tests = await db.collection('tests').find({}).toArray();
    console.log(`Found ${tests.length} tests.`);

    for (const test of tests) {
      console.log(`\nTest ID: ${test._id}, Title: ${test.title}, Exam: ${test.exam}`);
      const qIds = test.questions || [];
      console.log(`Question references: ${qIds.length}`);

      const questions = await db.collection('questions').find({ _id: { $in: qIds } }).toArray();
      console.log(`Matched questions: ${questions.length}`);

      let invalid = 0;
      for (const q of questions) {
        const hasOptions = q.options && q.options.length >= 4;
        const isDescriptive = q.type === 'descriptive' || q.questionType === 'descriptive' || !hasOptions;
        if (isDescriptive || !hasOptions || q.correctAnswer === undefined || q.correctAnswer === null) {
          invalid++;
          console.log(`  Invalid Q: ${q._id} | Text: ${(q.questionText || '').substring(0, 50)} | Options: ${q.options ? q.options.length : 0}`);
        }
      }
      console.log(`Invalid questions count: ${invalid}`);
    }
  } finally {
    await client.close();
  }
}

run().catch(console.error);
