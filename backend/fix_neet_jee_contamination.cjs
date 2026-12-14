const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const leaked = await questions.find({ examCode: 'NEET_UG', questionText: /\[JEE Main\]/i }).toArray();
  console.log(`Found ${leaked.length} JEE Main questions under NEET_UG.`);

  const result = await questions.updateMany(
    { examCode: 'NEET_UG', questionText: /\[JEE Main\]/i },
    { $set: { isActive: false, isPublished: false } }
  );
  console.log(`Deactivated ${result.modifiedCount} JEE Main questions found inside NEET collection.`);

  await mongoose.disconnect();
}
run().catch(console.error);

