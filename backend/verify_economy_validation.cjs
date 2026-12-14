const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const coll = db.collection('questions');
  
  const ecoPYQs = await coll.find({ subject: 'Economy', isPYQ: true, isActive: true }).toArray();
  console.log('Total Economy PYQs active:', ecoPYQs.length);
  
  let validCount = 0;
  let invalidCount = 0;
  
  for (const q of ecoPYQs) {
    const hasText = !!(q.questionText || q.text);
    const hasOptions = Array.isArray(q.options) && q.options.length === 4;
    const hasCorrectAnswer = q.correctAnswer !== undefined && q.correctAnswer !== null;
    
    if (hasText && hasOptions && hasCorrectAnswer) {
      validCount++;
    } else {
      invalidCount++;
      console.log('Invalid question found:', q._id, { hasText, optionsLen: q.options ? q.options.length : 0, hasCorrectAnswer });
    }
  }
  
  console.log('Valid Economy MCQs:', validCount);
  console.log('Invalid Economy MCQs:', invalidCount);
  process.exit(0);
}

run();
