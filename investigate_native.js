const { MongoClient } = require("mongodb");

async function run() {
  const client = new MongoClient("mongodb://127.0.0.1:27017/neetvault");
  try {
    await client.connect();
    const db = client.db("neetvault");
    const questions = await db.collection("questions").find({ examCode: "UPSC_CSE" }).toArray();
    console.log(`TOTAL_UPSC_QUESTIONS:${questions.length}`);
    questions.forEach((q, i) => {
      console.log(`Q${i+1}|ID:${q._id}|paperCode:${q.paperCode}|paper:${q.paper}|subject:${q.subject}|type:${q.questionType}|active:${q.isActive}|published:${q.isPublished}|text:${q.questionText?.substring(0, 40)}`);
    });
  } finally {
    await client.close();
  }
}

run().catch(console.error);
