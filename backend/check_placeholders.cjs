const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const pids = [
    '6b164d20d6e28f8f9b88b156',
    '6b164d20d6e28f8f9b88b159',
    '6b164d20d6e28f8f9b88b15c',
    '6b164d20d6e28f8f9b88b15f',
    '6b164d20d6e28f8f9b88b162'
  ];

  for (const id of pids) {
    const doc = await col.findOne({ _id: new mongoose.Types.ObjectId(id) });
    console.log('ID:', id, 'Found:', !!doc, doc ? { subject: doc.subject, isPYQ: doc.isPYQ, questionType: doc.questionType, active: doc.isActive, pub: doc.isPublished } : '');
  }

  await mongoose.disconnect();
}
run();
