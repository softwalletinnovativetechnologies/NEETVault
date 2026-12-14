const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const coll = db.collection('questions');
  
  // Deactivate non-MCQ descriptive questions (like MAINS questions)
  const result = await coll.updateMany({
    subject: 'Economy',
    isPYQ: true,
    $or: [
      { options: { $size: 0 } },
      { options: { $exists: false } },
      { paperCode: { $regex: /MAINS/i } },
      { questionText: { $regex: /evaluate|discuss|analyze|critically examine|explain the nature|comment/i } }
    ]
  }, {
    $set: { isActive: false, isPublished: false }
  });

  console.log('Deactivated descriptive / non-MCQ Economy records:', result.modifiedCount);
  
  const finalActiveEco = await coll.countDocuments({ subject: 'Economy', isPYQ: true, isActive: true });
  console.log('Final verified active valid Economy MCQ PYQs:', finalActiveEco);
  
  const validCheck = await coll.find({ subject: 'Economy', isPYQ: true, isActive: true }).toArray();
  let validCount = 0;
  for (const q of validCheck) {
    if (q.questionText && Array.isArray(q.options) && q.options.length === 4 && q.correctAnswer !== undefined) {
      validCount++;
    } else {
      console.log('Still invalid:', q._id, q.questionText?.substring(0, 40), q.options?.length);
    }
  }
  console.log('Fully verified valid Economy MCQs:', validCount);
  process.exit(0);
}

run();
