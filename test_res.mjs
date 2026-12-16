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
    status: function(code) {
      console.log('Status code:', code);
      return {
        json: function(data) {
          console.log('Data success:', data?.success);
          console.log('Data message:', data?.message);
          console.log('Data count:', data?.data?.questions?.length);
          console.log('Total:', data?.data?.total);
          data?.data?.questions?.forEach((q, i) => {
            console.log(`  [${i+1}] year: ${q.examYear}, num: ${q.questionNumber}, text: ${q.questionText?.substring(0, 50)}...`);
          });
        }
      };
    }
  };
  await getPYQs(req, res);
  process.exit(0);
}
run();
