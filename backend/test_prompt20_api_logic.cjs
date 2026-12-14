const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function test() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const filter = {
    questionType: "PYQ",
    isPublished: true,
    isActive: true,
    examCode: "NEET_UG",
    subject: "Chemistry",
    $and: [
      { questionText: { $exists: true, $nin: ["", null] } },
      { questionText: { $not: /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario/i } },
      { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
      { questionText: { $regex: /^.{5,}$/ } },
      { source: { $not: /JEE Advanced|JEE Main|UPSC/i } }
    ]
  };

  const rawDocs = await questions.find(filter).toArray();
  const uniqueMap = new Map();
  const uniqueDocs = [];
  rawDocs.forEach(q => {
    const key = (q.questionText || "").trim().toLowerCase();
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, true);
      uniqueDocs.push(q);
    }
  });

  const count = await questions.countDocuments(filter);
  console.log(`DB Count matching filter: ${count}`);
  console.log(`Raw fetched documents count: ${rawDocs.length}`);
  console.log(`Unique deduplicated count: ${uniqueDocs.length}`);

  await mongoose.disconnect();
}
test().catch(console.error);
