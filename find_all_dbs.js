import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";

async function run() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    // list all databases or inspect neetvault / test databases
    const adminDb = client.db().admin();
    const dbs = await adminDb.listDatabases();
    console.log("Databases:", dbs.databases.map(d => d.name));

    for (const dbInfo of dbs.databases) {
      const db = client.db(dbInfo.name);
      const collections = await db.listCollections().toArray();
      const colNames = collections.map(c => c.name);
      if (colNames.includes('mocktests') || colNames.includes('mocktests')) {
        const tests = await db.collection('mocktests').find({}).toArray();
        console.log(`\nDatabase: ${dbInfo.name}, MockTests count: ${tests.length}`);
        for (const t of tests) {
          console.log(`  - Title: "${t.title}", ID: ${t._id}, Questions: ${t.questions?.length}`);
          const questions = await db.collection('questions').find({ _id: { $in: t.questions || [] } }).toArray();
          let valid = 0;
          for (const q of questions) {
            const hasOptions = q.options && Array.isArray(q.options) && q.options.length >= 4;
            const hasCorrect = q.correctAnswer !== undefined && q.correctAnswer !== null && q.correctAnswer !== "";
            const isDesc = q.type === 'descriptive' || q.type === 'subjective' || q.isDescriptive;
            if (hasOptions && hasCorrect && !isDesc) valid++;
            else console.log(`    Invalid Q: ${q._id}, options: ${q.options?.length}, correct: ${q.correctAnswer}, type: ${q.type}`);
          }
          console.log(`    Valid MCQs resolved: ${valid}/${questions.length}`);
        }
      }
    }
  } finally {
    await client.close();
  }
}

run().catch(console.error);
