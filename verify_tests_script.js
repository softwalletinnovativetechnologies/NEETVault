import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });
import mongoose from 'mongoose';
import MockTest from './backend/src/models/MockTest.model.js';
import Question from './backend/src/models/Question.model.js';
import Exam from './backend/src/models/Exam.model.js';
import { isValidMCQ } from './backend/src/utils/mcqValidation.js';

async function auditFourMockTests() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const tests = await MockTest.find({}).populate('questions exam');
  
  console.log('=== NEETVault Mock Tests 1-4 Audit Report ===\n');
  
  const allIdsAcrossTests = new Map();
  
  for (const t of tests) {
    const testId = t._id.toString();
    const title = t.title;
    const questions = t.questions || [];
    const questionCount = questions.length;
    
    let validCount = 0;
    const uniqueIds = new Set();
    
    for (const q of questions) {
      if (!q) continue;
      const qId = q._id.toString();
      uniqueIds.add(qId);
      
      if (!allIdsAcrossTests.has(qId)) {
        allIdsAcrossTests.set(qId, []);
      }
      allIdsAcrossTests.set(qId, [...allIdsAcrossTests.get(qId), title]);
      
      if (isValidMCQ(q)) {
        validCount++;
      }
    }
    
    console.log(`Mock Test: ${title}`);
    console.log(`  ID: ${testId}`);
    console.log(`  API Questions Count: ${questionCount}`);
    console.log(`  Valid NEET MCQs: ${validCount}`);
    console.log(`  Unique Within Test: ${uniqueIds.size === questionCount ? 'YES' : 'NO'}`);
    console.log(`  Question IDs: ${Array.from(uniqueIds).join(', ')}`);
    console.log('----------------------------------------');
  }
  
  console.log('\n=== Duplicate Across Tests Analysis ===');
  let duplicateFound = false;
  for (const [qId, testTitles] of allIdsAcrossTests.entries()) {
    if (testTitles.length > 1) {
      duplicateFound = true;
      console.log(`Question ID ${qId} is shared between: ${testTitles.join(' & ')}`);
    }
  }
  if (!duplicateFound) {
    console.log('No questions are duplicated across Mock Tests 1-4.');
  }

  await mongoose.disconnect();
}

auditFourMockTests().catch(console.error);
