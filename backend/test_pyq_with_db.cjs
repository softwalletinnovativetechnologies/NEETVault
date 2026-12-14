const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }), 'questions');

  const filter = {
    questionType: 'PYQ',
    subject: 'Biology',
    isActive: true,
    isPublished: true,
    examCode: 'NEET_UG'
  };

  const count = await Question.countDocuments(filter);
  const sample = await Question.find(filter).limit(5).lean();

  console.log('MongoDB Direct Filter Count (Biology PYQs):', count);
  console.log('Sample question texts:', sample.map(s => s.questionText.substring(0, 50)));

  process.exit(0);
}

run();
