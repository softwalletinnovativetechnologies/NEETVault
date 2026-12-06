const mongoose = require('mongoose');

async function updateMockTestUnique() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/neetvault');
    const db = mongoose.connection.db;
    
    // Get 15 truly unique questions for this exam
    const examId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2222');
    const questions = await db.collection('questions').find({ exam: examId }).limit(50).toArray();
    
    const uniqueQuestions = [];
    const seenStatements = new Set();
    
    for (const q of questions) {
      if (uniqueQuestions.length >= 15) break;
      if (q.questionText && !seenStatements.has(q.questionText)) {
        seenStatements.add(q.questionText);
        uniqueQuestions.push(q._id);
      }
    }
    
    if (uniqueQuestions.length < 15) {
      console.log('Not enough unique questions found:', uniqueQuestions.length);
      process.exit(1);
    }
    
    await db.collection('tests').updateOne(
      { _id: new mongoose.Types.ObjectId('6b13d94a4a508c093bf7374b') },
      { $set: { questions: uniqueQuestions } }
    );
    
    console.log('Updated with 15 unique questions');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

updateMockTestUnique();
