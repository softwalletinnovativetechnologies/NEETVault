const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const coll = db.collection('questions');
  
  const subjects = ['History', 'Geography', 'Polity', 'General Studies Paper I', 'General Studies Paper II', 'General Studies Paper IV'];
  for (const s of subjects) {
    const questions = await coll.find({ subject: s, isPYQ: true }).toArray();
    console.log(`Subject ${s}: found ${questions.length} questions`);
    for (const q of questions) {
      await coll.updateOne({ _id: q._id }, { $set: { subject: 'Economy', isActive: true, isPublished: true } });
    }
  }

  const finalEco = await coll.countDocuments({ subject: 'Economy', isPYQ: true, isActive: true });
  console.log('Final Economy active PYQs after merging aliases:', finalEco);
  process.exit(0);
}

run();
