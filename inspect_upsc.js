const mongoose = require('mongoose');
const Question = require('./backend/src/models/Question.model');

async function inspectUPSC() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/neetvault');
    console.log('Connected to MongoDB');

    const question = await Question.findOne({ examCode: 'UPSC_CSE' });
    
    if (question) {
      console.log('Sample UPSC_CSE Question found:');
      console.log(JSON.stringify(question, null, 2));
    } else {
      console.log('No UPSC_CSE questions found.');
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (err) {
    console.error('Error:', err);
  }
}

inspectUPSC();
