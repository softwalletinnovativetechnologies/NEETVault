import { MongoClient } from 'mongodb';

const uri = "mongodb://localhost:27017";
const dbName = "neetvault"; // Adjust if your db name differs, or check connection string

async function verify() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(dbName);
    const mockTests = await db.collection('mocktests').find({}).toArray();
    
    console.log(`Found ${mockTests.length} mock tests in DB.`);
    for (const test of mockTests) {
      console.log(`\nTest: "${test.title}" (ID: ${test._id}), Exam: ${test.exam}, Questions count: ${test.questions?.length}`);
      
      const qIds = test.questions || [];
      const questions = await db.collection('questions').find({ _id: { $in: qIds } }).toArray();
      
      console.log(`Resolved questions count: ${questions.length}`);
      let allValid = true;
      for (const q of questions) {
        const hasOptions = q.options && Array.isArray(q.options) && q.options.length >= 4;
        const hasCorrect = q.correctAnswer !== undefined && q.correctAnswer !== null && q.correctAnswer !== "";
        const isDesc = q.type === 'descriptive' || q.type === 'subjective' || q.isDescriptive;
        if (!hasOptions || !hasCorrect || isDesc) {
          allValid = false;
          console.log(`  [INVALID QUESTION] ID: ${q._id}, Text: "${(q.questionText || '').substring(0, 40)}...", Options: ${q.options?.length}, Correct: ${q.correctAnswer}, Type: ${q.type}`);
        }
      }
      if (allValid && questions.length === 15) {
        console.log(`  [OK] All 15 questions are valid MCQs with 4 options and correct answers.`);
      }
    }
  } finally {
    await client.close();
  }
}

verify().catch(console.error);
