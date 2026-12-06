import { MongoClient } from 'mongodb';

const uri = "mongodb://127.0.0.1:27017/neetvault";

async function run() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db();
    const mockTests = await db.collection('mocktests').find({}).toArray();
    console.log(`Total Mock Tests: ${mockTests.length}`);
    for (const test of mockTests) {
      console.log(`- ID: ${test._id}, Title: "${test.title}", Exam: ${test.exam}, Questions: ${test.questions?.length}`);
      const questions = await db.collection('questions').find({ _id: { $in: test.questions || [] } }).toArray();
      let validCount = 0;
      for (const q of questions) {
        const hasOptions = q.options && Array.isArray(q.options) && q.options.length >= 4;
        const hasCorrect = q.correctAnswer !== undefined && q.correctAnswer !== null && q.correctAnswer !== "";
        const isDesc = q.type === 'descriptive' || q.type === 'subjective' || q.isDescriptive;
        if (hasOptions && hasCorrect && !isDesc) {
          validCount++;
        } else {
          console.log(`  Invalid Q in test: ${q._id} - options: ${q.options?.length}, correct: ${q.correctAnswer}, type: ${q.type}`);
        }
      }
      console.log(`  Valid MCQs resolved: ${validCount}/${questions.length}`);
    }
  } finally {
    await client.close();
  }
}

run().catch(console.error);
