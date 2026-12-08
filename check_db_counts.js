const { MongoClient } = require('mongodb');

async function run() {
  const client = new MongoClient('mongodb://localhost:27017');
  try {
    await client.connect();
    const db = client.db('neetvault');
    const collection = db.collection('questions');
    const result = await collection.aggregate([
      { $group: { _id: '$exam', count: { $sum: 1 } } }
    ]).toArray();
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}
run();
