import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();
import './src/models/User.model.js';
import './src/models/MockTest.model.js';
import TestAttempt from './src/models/TestAttempt.model.js';
import User from './src/models/User.model.js';

async function inspectAttempts() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const attempts = await TestAttempt.find({}).populate('student', 'fullName email role').populate('mockTest', 'title').populate('test', 'title').lean();
  console.log('Total attempts:', attempts.length);
  
  const naAttempts = attempts.filter(a => !a.student || !a.student.fullName);
  console.log('Attempts with N/A student (or missing student):', naAttempts.length);
  
  for (const [idx, a] of naAttempts.entries()) {
    console.log('\n--- N/A Attempt #' + (idx + 1) + ' ---');
    console.log('Attempt ID:', a._id);
    console.log('Student field (populated/raw):', a.student);
    console.log('MockTest field:', a.mockTest);
    console.log('Test field:', a.test);
    console.log('CreatedAt:', a.createdAt);
    
    const rawDoc = await TestAttempt.findById(a._id).lean();
    console.log('Raw student ObjectId in DB:', rawDoc.student);
    if (rawDoc.student) {
      const userDoc = await User.findById(rawDoc.student);
      console.log('User exists in database?:', !!userDoc);
      if (!userDoc) {
        console.log('-> ROOT CAUSE: Student ID referenced in TestAttempt does not exist in User collection (orphaned reference / deleted user).');
      }
    } else {
      console.log('-> ROOT CAUSE: Student reference is null or missing in TestAttempt document.');
    }
  }

  const validAttempts = attempts.filter(a => a.student && a.student.fullName);
  console.log('\nCorrectly populated attempts count:', validAttempts.length);
  if (validAttempts.length > 0) {
    const v = validAttempts[0];
    console.log('Sample Valid Attempt ID:', v._id);
    console.log('Sample Valid Student Name:', v.student.fullName, '| Email:', v.student.email);
    console.log('Sample Valid MockTest Title:', v.mockTest?.title || v.test?.title);
  }

  await mongoose.disconnect();
}

inspectAttempts().catch(err => { console.error(err); process.exit(1); });
