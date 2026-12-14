const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const leaked = await questions.find({ examCode: 'NEET_UG', questionText: /\[JEE Main\]/i }).toArray();
  console.log(`Found ${leaked.length} leaked questions.`);
  
  if (leaked.length > 0) {
    const res = await questions.deleteMany({ examCode: 'NEET_UG', questionText: /\[JEE Main\]/i });
    console.log(`Deleted ${res.deletedCount} leaked questions.`);
  }

  await mongoose.disconnect();
}
run().catch(console.error);
