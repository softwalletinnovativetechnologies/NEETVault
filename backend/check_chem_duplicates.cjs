const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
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
      { questionText: { $not: /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario|Mock Question/i } },
      { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
      { questionText: { $regex: /^.{5,}$/ } },
      { source: { $not: /JEE Advanced|JEE Main|UPSC/i } },
      { "options.text": { $not: /Option [A-D]/i } }
    ]
  };

  const raw = await questions.find(filter).toArray();
  const seen = new Map();
  raw.forEach(q => {
    const text = (q.questionText || "").trim().toLowerCase();
    if (seen.has(text)) {
      console.log('Duplicate text found:', text.substring(0, 50), 'IDs:', seen.get(text), q._id);
    } else {
      seen.set(text, q._id);
    }
  });

  await mongoose.disconnect();
}
check().catch(console.error);
