const mongoose = require('mongoose');
require('dotenv').config();

async function inspect() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(uri);

  // Use the collection names directly as defined in the models or as they appear in DB
  const MockTest = mongoose.model('MockTest', new mongoose.Schema({}, { strict: false }), 'tests');
  const TestAttempt = mongoose.model('TestAttempt', new mongoose.Schema({}, { strict: false }), 'testattempts');

  // Try finding by ID, but also try listing some documents to see what the collection looks like
  const mockTest = await MockTest.findOne({ _id: new mongoose.Types.ObjectId('6b13d94a4a508c093bf7374b') });
  const attempt = await TestAttempt.findOne({ _id: new mongoose.Types.ObjectId('6b13e718cb95c4e676cc27e3') });

  console.log('--- MockTest ---');
  console.log(mockTest ? JSON.stringify(mockTest, null, 2) : 'Not found');

  console.log('\n--- Attempt ---');
  console.log(attempt ? JSON.stringify(attempt, null, 2) : 'Not found');

  // If not found, list a few documents to verify collection names
  if (!mockTest) {
    const sampleMock = await MockTest.findOne({});
    console.log('\n--- Sample MockTest ---');
    console.log(sampleMock ? JSON.stringify(sampleMock, null, 2) : 'No mock tests found');
  }

  if (!attempt) {
    const sampleAttempt = await TestAttempt.findOne({});
    console.log('\n--- Sample Attempt ---');
    console.log(sampleAttempt ? JSON.stringify(sampleAttempt, null, 2) : 'No attempts found');
  }

  await mongoose.disconnect();
}

inspect().catch(console.error);
