import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();
import { getPYQSubjects, getPYQs } from './backend/src/controllers/question.controller.js';

async function test() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
    console.log('Connected to DB');
    
    const reqSubjects = {
      query: { examCode: 'JEE_ADVANCED' },
      user: { role: 'student', activeExamCode: 'JEE_ADVANCED' }
    };
    const resSubjects = {
      status: (code) => ({
        json: (data) => {
          console.log('getPYQSubjects status:', code, JSON.stringify(data, null, 2));
        }
      })
    };
    
    await getPYQSubjects(reqSubjects, resSubjects);

    const reqPYQs = {
      query: { examCode: 'JEE_ADVANCED', subject: 'Mathematics' },
      user: { role: 'student', activeExamCode: 'JEE_ADVANCED' }
    };
    const resPYQs = {
      status: (code) => ({
        json: (data) => {
          console.log('getPYQs status:', code, JSON.stringify(data, null, 2));
        }
      })
    };

    await getPYQs(reqPYQs, resPYQs);
  } catch (e) {
    console.error('Error in test:', e);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}
test();
