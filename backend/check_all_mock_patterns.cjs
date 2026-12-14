const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  for (const subject of ['Biology', 'Physics', 'Chemistry']) {
    const mockCount = await questions.countDocuments({ 
      examCode: 'NEET_UG', 
      subject, 
      questionType: 'PYQ', 
      $or: [
        { questionText: /Mock Question/i },
        { questionText: /Sample/i },
        { questionText: /Placeholder/i }
      ]
    });
    console.log(`Subject: ${subject} | Mock/Synthetic count: ${mockCount}`);
  }

  await mongoose.disconnect();
}
check().catch(console.error);
