const { MongoClient } = require("mongodb");

async function run() {
  const client = new MongoClient("mongodb://127.0.0.1:27017/neetvault");
  try {
    await client.connect();
    const db = client.db("neetvault");
    
    // Find all practice questions for UPSC_CSE
    const questions = await db.collection("questions").find({ 
      examCode: "UPSC_CSE",
      questionType: "PRACTICE"
    }).toArray();
    
    console.log(`Total UPSC PRACTICE questions: ${questions.length}`);
    questions.forEach((q, idx) => {
      console.log(`[${idx+1}] ID: ${q._id}, paperCode: ${q.paperCode}, subject: ${q.subject}, text: ${q.text?.substring(0, 50)}...`);
    });

  } finally {
    await client.close();
  }
}

run().catch(console.error);
