const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/production_backend";
  await mongoose.connect(uri);
  const Question = mongoose.model("Question", new mongoose.Schema({}, { strict: false }), "questions");

  const results = await Question.find({
    questionText: { $regex: /Corporate social responsibility|CSR|ethical corporate governance/i }
  }).lean();

  console.log(`Matched questions: ${results.length}`);
  for (const q of results) {
    console.log(`- ID: ${q._id} | Text: "${q.questionText}" | Exam: ${q.exam} | Options: ${q.options?.length}`);
  }

  await mongoose.connection.close();
  process.exit(0);
}

run();
