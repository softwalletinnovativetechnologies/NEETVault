const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function verify() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  for (const subject of ['Biology', 'Physics', 'Chemistry']) {
    const filter = {
      questionType: "PYQ",
      isPublished: true,
      isActive: true,
      examCode: "NEET_UG",
      subject,
      $and: [
        { questionText: { $exists: true, $nin: ["", null] } },
        { questionText: { $not: /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario|Mock Question/i } },
        { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
        { questionText: { $regex: /^.{5,}$/ } },
        { source: { $not: /JEE Advanced|JEE Main|UPSC/i } },
        { "options.text": { $not: /Option [A-D]/i } }
      ]
    };

    const count = await questions.countDocuments(filter);
    console.log(`Subject: ${subject} | Eligible Count: ${count}`);
  }

  await mongoose.disconnect();
}
verify().catch(console.error);
