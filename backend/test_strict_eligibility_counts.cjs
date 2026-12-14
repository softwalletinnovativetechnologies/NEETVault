const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  for (const subject of ['Biology', 'Physics', 'Chemistry']) {
    const query = {
      examCode: 'NEET_UG',
      subject,
      questionType: 'PYQ',
      isPublished: true,
      isActive: true,
      questionText: { $exists: true, $nin: ["", null] },
      $and: [
        { questionText: { $not: /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario/i } },
        { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
        { questionText: { $regex: /^.{5,}$/ } },
        { source: { $not: /JEE Advanced|JEE Main|UPSC/i } }
      ]
    };

    const rawRecords = await questions.find(query).toArray();
    // Deduplicate by normalized question text
    const uniqueMap = new Map();
    const uniqueRecords = [];
    rawRecords.forEach(q => {
      const textKey = (q.questionText || "").trim().toLowerCase();
      if (!uniqueMap.has(textKey)) {
        uniqueMap.set(textKey, true);
        uniqueRecords.push(q);
      }
    });

    console.log(`Subject: ${subject} | Eligible & Unique Count: ${uniqueRecords.length} (Raw matching: ${rawRecords.length})`);
  }

  await mongoose.disconnect();
}
check().catch(console.error);
