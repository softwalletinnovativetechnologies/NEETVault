const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  // Let's define the strict eligibility criteria query for NEET UG Chemistry (or general NEET UG)
  const eligibilityQuery = {
    questionType: "PYQ",
    isPublished: true,
    isActive: true,
    examCode: "NEET_UG",
    subject: "Chemistry",
    questionText: { $exists: true, $nin: ["", null] },
    $and: [
      { questionText: { $not: /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario/i } },
      { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
      { questionText: { $regex: /^.{5,}$/ } }
    ]
  };

  const eligibleCount = await questions.countDocuments(eligibilityQuery);
  console.log('Eligible NEET UG Chemistry count via strict query:', eligibleCount);

  // Let's also check distinct texts to prevent duplicates
  const allEligible = await questions.find(eligibilityQuery).toArray();
  const uniqueMap = new Map();
  const uniqueRecords = [];
  allEligible.forEach(q => {
    const textKey = (q.questionText || "").trim().toLowerCase();
    if (!uniqueMap.has(textKey)) {
      uniqueMap.set(textKey, true);
      uniqueRecords.push(q);
    }
  });

  console.log('Unique eligible NEET UG Chemistry count after deduplication:', uniqueRecords.length);

  await mongoose.disconnect();
}
check().catch(console.error);
