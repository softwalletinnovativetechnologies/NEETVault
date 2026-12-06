const mongoose = require('mongoose');
require('dotenv').config();

async function inspect() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    const MockTest = mongoose.model('MockTest', new mongoose.Schema({}, { strict: false }), 'tests');
    const TestAttempt = mongoose.model('TestAttempt', new mongoose.Schema({}, { strict: false }), 'testattempts');

    // Find the most recent attempt to see its structure
    const attempt = await TestAttempt.findOne().sort({ createdAt: -1 });
    console.log('--- Recent Attempt ---');
    if (attempt) {
      console.log('ID:', attempt._id);
      console.log('Answers length:', attempt.answers ? attempt.answers.length : 'N/A');
      console.log('Total Questions:', attempt.totalQuestions);
    } else {
      console.log('No attempts found.');
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

inspect();
