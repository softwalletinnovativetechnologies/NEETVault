const mongoose = require('mongoose');
const MockTest = require('./backend/src/models/MockTest.model.js').default;
const Question = require('./backend/src/models/Question.model.js').default;

async function inspectMockTest1() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/neetvault');
    console.log('Connected to MongoDB');
    
    const test = await MockTest.findOne({ title: /Mock Test 1/i }).populate('questions');
    
    if (!test) {
      console.log('Mock Test 1 not found');
      process.exit(0);
    }

    console.log('Test Title:', test.title);
    console.log('Number of questions assigned:', test.questions.length);
    
    test.questions.forEach((q, index) => {
      console.log(`Position ${index + 1}: ID ${q._id}, Statement: ${q.statement ? q.statement.substring(0, 50) : 'N/A'}`);
    });

    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

inspectMockTest1();
