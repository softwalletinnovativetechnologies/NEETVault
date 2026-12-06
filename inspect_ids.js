const { MongoClient, ObjectId } = require('mongodb');

async function inspect() {
  const client = new MongoClient('mongodb://localhost:27017');
  await client.connect();
  const db = client.db('neetvault');

  const mockTest = await db.collection('mocktests').findOne({ _id: new ObjectId('6b13d94a4a508c093bf7374b') });
  const attempt = await db.collection('testattempts').findOne({ _id: new ObjectId('6b13e718cb95c4e676cc27e3') });
  const totalQuestions = await db.collection('questions').countDocuments();

  console.log('--- MockTest ---');
  console.log('Configured question count:', mockTest?.questions?.length);
  console.log('Linked question IDs count:', mockTest?.questionIds?.length);
  
  console.log('\n--- TestAttempt ---');
  console.log('Saved question IDs count:', attempt?.questions?.length);
  
  console.log('\n--- Database ---');
  console.log('Total valid questions:', totalQuestions);

  await client.close();
}

inspect().catch(console.error);
