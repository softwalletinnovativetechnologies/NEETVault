const { MongoClient } = require("mongodb");
async function run() {
  const client = new MongoClient("mongodb://localhost:27017/neetvault");
  await client.connect();
  const db = client.db();
  const docs = await db.collection("questions").find({
    subject: "Biology",
    "options.text": { $regex: /See source PDF/i }
  }).toArray();
  docs.forEach((d, i) => {
    let pageNum = "Unknown";
    for (const opt of d.options) {
      const match = opt.text && opt.text.match(/page\s+(\d+)/i);
      if (match) {
        pageNum = match[1];
        break;
      }
    }
    console.log(`${i+1} | ${d._id} | ${d.examYear} | ${d.questionNumber} | NEET_${d.examYear}_UG.pdf | ${pageNum} | No (Options contain placeholders) | No`);
  });
  await client.close();
}
run();
