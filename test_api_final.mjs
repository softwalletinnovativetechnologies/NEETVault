import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import('./backend/src/controllers/question.controller.js').then(async m => {
  const mongoose = (await import('mongoose')).default;
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  
  const reqSub = { query: { examCode: 'JEE_ADVANCED' }, user: { role: 'student', activeExamCode: 'JEE_ADVANCED' } };
  let subData = null;
  const resSub = {
    status(c) {
      return {
        json(d) {
          subData = d;
          console.log('API Subjects Response:', JSON.stringify(d, null, 2));
        }
      };
    }
  };
  await m.getPYQSubjects(reqSub, resSub);

  const reqPyq = { query: { examCode: 'JEE_ADVANCED', subject: 'Mathematics' }, user: { role: 'student', activeExamCode: 'JEE_ADVANCED' } };
  let pyqData = null;
  const resPyq = {
    status(c) {
      return {
        json(d) {
          pyqData = d;
          console.log('API PYQs Response Total:', d.data?.total, 'Questions:', d.data?.questions?.length);
        }
      };
    }
  };
  await m.getPYQs(reqPyq, resPyq);

  process.exit(0);
});
