import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import('./backend/src/controllers/question.controller.js').then(async m => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const req = {
    query: { examCode: 'JEE_ADVANCED', subject: 'Mathematics' },
    user: { role: 'student', activeExamCode: 'JEE_ADVANCED' }
  };
  const res = {
    status(c) {
      return {
        json(d) {
          console.log('STATUS:', c);
          console.log('TOTAL:', d.data?.total);
          console.log('QUESTIONS LENGTH:', d.data?.questions?.length);
          if (d.data?.questions?.length > 0) {
            console.log('FIRST QUESTION:', d.data.questions[0].questionText);
          }
        }
      };
    }
  };
  await m.getPYQs(req, res);
  process.exit(0);
});
