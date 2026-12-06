const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/production_backend";
  await mongoose.connect(uri);
  const Question = mongoose.model("Question", new mongoose.Schema({}, { strict: false }), "questions");

  const results = await Question.find({}).lean();
  console.log(`Total questions in DB: ${results.length}`);
  const match = results.find(q => (q.questionText || "").toLowerCase().includes("corporate"));
  if (match) {
    console.log("Found match:", match);
  } else {
    console.log("No match found for 'corporate'. Let's search for 'sustainable'.");
    const match2 = results.find(q => (q.questionText || "").toLowerCase().includes("sustainable"));
    if (match2) {
      console.log("Found match2:", match2);
    }
  }

  await mongoose.connection.close();
  process.exit(0);
}

run();
