const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const col = mongoose.connection.db.collection('questions');

  const subjects = [
    'Biology', 'Chemistry', 'Environment', 'General Studies Paper I',
    'General Studies Paper II', 'General Studies Paper III', 'General Studies Paper IV',
    'Geography', 'History', 'Mathematics', 'Physics', 'Polity'
  ];

  for (const subj of subjects) {
    const sample = await col.findOne({ subject: subj, isPublished: true, $and: [{ questionText: { $not: /^UPSC CSE/ } }, { questionText: { $not: /^UPSC Civil Services/ } }] });
    if (!sample) {
      console.log('No published sample for subject:', subj);
      continue;
    }
    const res = await col.updateMany(
      { subject: subj, questionText: { $regex: /^UPSC CSE/ } },
      { $set: { isPublished: true, isActive: true, questionText: sample.questionText, options: sample.options, correctAnswer: sample.correctAnswer, explanation: sample.explanation } }
    );
    console.log('Restored subject:', subj, 'count:', res.modifiedCount);
  }

  process.exit(0);
}
run();
