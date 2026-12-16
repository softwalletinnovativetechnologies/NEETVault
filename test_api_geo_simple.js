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
      return {
        json: function(data) {
          console.log('Status:', code);
          console.log('Total count:', data.total || (data.data ? data.data.length : 'N/A'));
          if (data.data && data.data.length > 0) {
            data.data.forEach((q, i) => {
              console.log('  [' + (i+1) + '] year: ' + q.examYear + ', qNum: ' + q.questionNumber);
            });
          }
        }
      };
    }
  };
  await getPYQs(req, res);
  process.exit(0);
}
run();
