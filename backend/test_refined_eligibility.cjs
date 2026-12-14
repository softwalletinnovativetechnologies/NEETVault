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
    // Exclude records where options have generic "Option A", "Option B", etc.
    const nonGenericOptionsRecords = rawRecords.filter(q => {
      const opts = q.options || [];
      if (opts.length === 0) return true; // if no options or not MCQ, check questionType
      return !opts.some(opt => /Option [A-D]/i.test(opt.text || ""));
    });

    // Deduplicate by normalized question text
    const uniqueMap = new Map();
    const uniqueRecords = [];
    nonGenericOptionsRecords.forEach(q => {
      const textKey = (q.questionText || "").trim().toLowerCase();
      if (!uniqueMap.has(textKey)) {
        uniqueMap.set(textKey, true);
        uniqueRecords.push(q);
      }
    });

    console.log(`Subject: ${subject} | Refined Eligible & Unique Count: ${uniqueRecords.length}`);
  }

  await mongoose.disconnect();
}
check().catch(console.error);
