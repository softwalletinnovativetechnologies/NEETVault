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
      { questionText: { $not: /JEE Advanced|JEE Main|UPSC|mathematical expression|reaction sequence|physical scenario/i } },
      { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
      { questionText: { $regex: /^.{5,}$/ } },
      { source: { $not: /JEE Advanced|JEE Main|UPSC/i } }
    ]
  };

  const rawDocs = await questions.find(filter).toArray();
  const genericOptDocs = rawDocs.filter(q => (q.options || []).some(opt => /Option [A-D]/i.test(opt.text || "")));
  console.log('Docs matching filter but having generic options:', genericOptDocs.length);
  if (genericOptDocs.length > 0) {
    console.log('Sample generic option doc:', {
      id: genericOptDocs[0]._id,
      text: genericOptDocs[0].questionText,
      options: genericOptDocs[0].options,
      source: genericOptDocs[0].source
    });
  }

  await mongoose.disconnect();
}
check().catch(console.error);
