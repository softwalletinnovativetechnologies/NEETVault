const { MongoClient } = require("mongodb");

async function run() {
  const client = new MongoClient("mongodb://127.0.0.1:27017/neetvault");
  try {
    await client.connect();
    const db = client.db("neetvault");
    const questions = await db.collection("questions").find({ 
      examCode: "UPSC_CSE",
      questionType: "PRACTICE"
    }).toArray();
    
    questions.forEach((q, i) => {
      console.log(`\n=== Q${i+1} [ID: ${q._id}] ===`);
      console.log(`paperCode: ${q.paperCode}`);
      console.log(`subject: ${q.subject}`);
      console.log(`topic: ${q.topic}`);
      console.log(`text: ${q.questionText}`);
      console.log(`options:`, q.options);
      console.log(`correctAnswer: ${q.correctAnswer}`);
      console.log(`explanation: ${q.explanation}`);
    });
  } finally {
    await client.close();
  }
}

run().catch(console.error);
