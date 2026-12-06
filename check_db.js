import mongoose from 'mongoose';
import Question from './backend/src/models/Question.model.js';
import Exam from './backend/src/models/Exam.model.js';
import MockTest from './backend/src/models/MockTest.model.js';

async function check() {
  await mongoose.connect('mongodb://127.0.0.1:27017/neetvault');
  const count = await Question.countDocuments();
  console.log('Total questions in DB:', count);
  const sample = await Question.findOne().lean();
  console.log('Sample question:', sample);
  const exams = await Exam.find({}).lean();
  console.log('Exams:', exams);
  const tests = await MockTest.find({}).lean();
  console.log('Mock tests count:', tests.length);
  for (const t of tests) {
    console.log('Test:', t._id, t.title, 'Exam:', t.exam, 'Questions count:', t.questions ? t.questions.length : 0);
  }
  await mongoose.disconnect();
}
check();
