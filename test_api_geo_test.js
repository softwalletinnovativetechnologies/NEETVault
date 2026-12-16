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
          console.log('SUCCESS:', data.success);
          console.log('TOTAL:', data.data ? data.data.total : 'N/A');
          console.log('QUESTIONS LENGTH:', data.data && data.data.questions ? data.data.questions.length : 'N/A');
        }
      };
    }
  };
  await getPYQs(req, res);
  process.exit(0);
}
run();
