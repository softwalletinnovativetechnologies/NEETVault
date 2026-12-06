const mongoose = require('mongoose');
const MockTest = require('./backend/src/models/MockTest.model.js').default;

async function findMockTest1() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/neetvault', {
      serverSelectionTimeoutMS: 5000
    });
    console.log('Connected to MongoDB');
    const tests = await MockTest.find({ title: /Mock Test 1/i });
    console.log('Found Mock Tests:', JSON.stringify(tests, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Connection error:', err);
    process.exit(1);
  }
}

findMockTest1();
