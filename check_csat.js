const { MongoClient, ObjectId } = require("mongodb");

async function run() {
  const client = new MongoClient("mongodb://127.0.0.1:27017/neetvault");
  try {
    await client.connect();
    const db = client.db("neetvault");
    
    // Let's check questions with questionType: "PRACTICE" and examCode: "UPSC_CSE"
    const questions = await db.collection("questions").find({ 
      examCode: "UPSC_CSE",
      questionType: "PRACTICE"
    }).toArray();
    
    console.log(`Found ${questions.length} UPSC Practice questions.`);
    
    // Let's see if any of them are CSAT / Aptitude / Reasoning / Comprehension or should be CSAT Paper II
    questions.forEach((q, i) => {
      console.log(`[${i+1}] ID: ${q._id} | PaperCode: ${q.paperCode} | Subject: ${q.subject} | Text: ${q.questionText?.substring(0, 60)}`);
    });

  } finally {
    await client.close();
  }
}

run().catch(console.error);
