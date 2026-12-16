import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();
import { getPYQs } from './backend/src/controllers/question.controller.js';

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const req = {
    query: { examCode: 'UPSC_CSE', subject: 'Polity' },
    user: { role: 'student', activeExamCode: 'UPSC_CSE' }
  };
  const res = {
    status: (code) => ({
      json: (data) => {
        console.log('SUCCESS:', data.success);
        console.log('TOTAL:', data.data?.total);
        console.log('QUESTIONS LENGTH:', data.data?.questions?.length);
      }
    })
  };
  await getPYQs(req, res);
  process.exit(0);
}
run();
