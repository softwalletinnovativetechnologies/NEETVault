const { MongoClient } = require('mongodb');

async function run() {
  const client = new MongoClient('mongodb://localhost:27017');
  await client.connect();
  const db = client.db('neetvault');
  const exams = await db.collection('exams').find({}).toArray();
  console.log('Exams:', JSON.stringify(exams, null, 2));
  
  for (const e of exams) {
    const count = await db.collection('questions').countDocuments({ exam: e._id });
    console.log("Exam " + e.name + " (" + e.code + "): " + count + " questions");
    const subs = await db.collection('questions').distinct('subject', { exam: e._id });
    console.log("  Subjects:", subs);
    const years = await db.collection('questions').distinct('examYear', { exam: e._id });
    console.log("  Years:", years);
  }
  await client.close();
}

run().catch(console.error);
