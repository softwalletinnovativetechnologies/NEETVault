import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import { getPYQs } from './backend/src/controllers/question.controller.js';

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');

  const req = {
    query: { examCode: 'UPSC_CSE', subject: 'Geography' },
    user: { role: 'student', activeExamCode: 'UPSC_CSE' }
  };

  const res = {
    status: function(code) {
      console.log('API Status:', code);
      return {
        json: function(data) {
          console.log('Total count:', data?.data?.total);
          console.log('Questions count:', data?.data?.questions?.length);
          const questions = data?.data?.questions || [];
          questions.forEach((q, i) => {
            console.log('  [' + (i+1) + '] id: ' + q._id + ', year: ' + q.examYear + ', num: ' + q.questionNumber + ', text: ' + q.questionText.substring(0, 40) + '...');
          });
        }
      };
    }
  };

  await getPYQs(req, res);
  process.exit(0);
}
run();
