const mongoose = require('mongoose');

async function verifyMockTest() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/neetvault');
    const db = mongoose.connection.db;
    
    const test = await db.collection('tests').findOne({ _id: new mongoose.Types.ObjectId('6b13d94a4a508c093bf7374b') });
    
    if (!test) {
      console.log('Test not found');
      process.exit(0);
    }

    console.log('Questions count:', test.questions.length);
    console.log('Unique questions count:', new Set(test.questions.map(q => q.toString())).size);
    
    const questions = await db.collection('questions').find({ _id: { $in: test.questions } }).toArray();
    
    questions.forEach((q, index) => {
      console.log(`Position ${index + 1}: ID ${q._id}, Statement: ${q.questionText ? q.questionText.substring(0, 50) : 'N/A'}, Options: ${q.options ? q.options.length : 0}`);
    });

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

verifyMockTest();
