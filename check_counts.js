const mongoose = require('mongoose');
require('dotenv').config();
async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  for (const sub of ['Physics', 'Chemistry', 'Mathematics']) {
    const count = await Question.countDocuments({
      examCode: 'JEE_ADVANCED',
      subject: sub,
      questionType: 'PYQ',
      isActive: true,
      isPublished: true
    });
    console.log('JEE_ADVANCED ' + sub + ': ' + count);
  }

  process.exit(0);
}
run();
