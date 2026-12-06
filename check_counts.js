const { MongoClient, ObjectId } = require("mongodb");

async function run() {
  const client = new MongoClient("mongodb://127.0.0.1:27017/neetvault");
  try {
    await client.connect();
    const db = client.db("neetvault");
    
    // Let's check all questions with examCode: "UPSC_CSE"
    const questions = await db.collection("questions").find({ 
      examCode: "UPSC_CSE"
    }).toArray();
    
    console.log(`Total UPSC_CSE questions in DB: ${questions.length}`);
    
    let gs1Count = 0;
    let csatCount = 0;
    let mainsCount = 0;
    
    questions.forEach(q => {
      if (q.paperCode === "UPSC_PRELIMS_GS1" || q.paperCode === "PRELIMS_GS1" || q.paperCode === "GS1") {
        gs1Count++;
      } else if (q.paperCode === "UPSC_PRELIMS_CSAT" || q.paperCode === "PRELIMS_CSAT" || q.paperCode === "CSAT") {
        csatCount++;
      } else if (q.paperCode && q.paperCode.includes("MAINS")) {
        mainsCount++;
      } else {
        console.log(`Other paperCode: ${q.paperCode} for question ID ${q._id}`);
      }
    });
    
    console.log(`GS1 Prelims / Questions count: ${gs1Count}`);
    console.log(`CSAT Prelims count: ${csatCount}`);
    console.log(`Mains count: ${mainsCount}`);

  } finally {
    await client.close();
  }
}

run().catch(console.error);
