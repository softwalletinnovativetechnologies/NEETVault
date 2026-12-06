import mongoose from 'mongoose';
import MockTest from './backend/src/models/MockTest.model.js';
import TestAttempt from './backend/src/models/TestAttempt.model.js';

async function diagnose() {
  await mongoose.connect('mongodb://127.0.0.1:27017/neetvault');
  
  const mockTestId = '6b13d94a4a508c093bf7374b';
  const attemptId = '6b13e718cb95c4e676cc27e3';

  const mockTest = await MockTest.findById(mockTestId);
  console.log('MockTest questions count:', mockTest.questions.length);
  console.log('MockTest questions IDs:', mockTest.questions.map(q => q.toString()));

  const attempt = await TestAttempt.findById(attemptId).populate('answers.question');
  console.log('Attempt totalQuestions:', attempt.totalQuestions);
  console.log('Attempt answers count:', attempt.answers.length);
  
  const invalidAnswers = attempt.answers.filter(a => !a.question);
  console.log('Invalid answers count:', invalidAnswers.length);
  
  await mongoose.disconnect();
}

diagnose().catch(console.error);
