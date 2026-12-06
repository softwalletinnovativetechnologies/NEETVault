import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });
import { isValidMCQ } from './src/utils/mcqValidation.js';

async function diagnoseMockTest2() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  const mt2 = await db.collection('tests').findOne({ title: 'Mock Test 2' });
  if (!mt2) {
    console.log('Mock Test 2 not found');
    await mongoose.disconnect();
    return;
  }

  console.log('========================================');
  console.log(`Mock Test: ${mt2.title} (ID: ${mt2._id})`);
  console.log(`Assigned questions: ${(mt2.questions || []).length}`);
  console.log('========================================');

  const qIds = mt2.questions || [];
  let validCount = 0;
  let invalidCount = 0;

  for (let i = 0; i < qIds.length; i++) {
    const qId = qIds[i];
    const q = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId(qId) });
    
    console.log(`\n--- Question ${i + 1} (ID: ${qId}) ---`);
    if (!q) {
      console.log('Validation Result: REJECTED');
      console.log('Exact Validation Failure Reason: Question document not found in database collection.');
      invalidCount++;
      continue;
    }

    console.log('Question text:', q.questionText || q.text || 'Missing');
    console.log('Exam code:', q.exam || q.examCode || 'N/A');
    console.log('Subject:', q.subject || 'N/A');
    console.log('Number of options:', q.options ? q.options.length : 0);
    console.log('Correct answer:', q.correctAnswer);
    console.log('Explanation:', q.explanation ? 'Present' : 'Missing');

    const valid = isValidMCQ(q);
    if (valid) {
      console.log('Validation Result: VALID');
      validCount++;
    } else {
      console.log('Validation Result: INVALID');
      invalidCount++;
      let reasons = [];
      const text = q.questionText || q.text;
      if (!text || typeof text !== 'string' || text.trim() === '') reasons.push('Missing or invalid question text');
      if (q.type === 'descriptive' || q.type === 'subjective' || q.isDescriptive === true) reasons.push('Descriptive/subjective type');
      if (!q.options || !Array.isArray(q.options) || q.options.length !== 4) reasons.push(`Options count is ${q.options ? q.options.length : 0} (expected 4)`);
      if (q.options && Array.isArray(q.options)) {
        const hasEmpty = q.options.some(o => {
          const t = typeof o === 'string' ? o : (o.text || o.optionText || '');
          return !t || t.trim() === '';
        });
        if (hasEmpty) reasons.push('One or more empty option texts');
        const unique = new Set(q.options.map(o => typeof o === 'string' ? o : (o.text || o.optionText || '')));
        if (unique.size !== 4) reasons.push('Duplicate option texts found');
      }
      if (q.correctAnswer === undefined || q.correctAnswer === null || q.correctAnswer === '') {
        reasons.push('Missing correct answer');
      } else {
        const expected = ['A', 'B', 'C', 'D'];
        if (Array.isArray(q.correctAnswer)) {
          if (!q.correctAnswer.every(a => expected.includes(String(a).trim().toUpperCase()))) {
            reasons.push('Invalid correct answer format');
          }
        } else {
          if (!expected.includes(String(q.correctAnswer).trim().toUpperCase())) {
            reasons.push(`Invalid correct answer "${q.correctAnswer}" (expected A, B, C, or D)`);
          }
        }
      }
      console.log('Exact Validation Failure Reason:', reasons.join('; ') || 'Unknown validation rule failure');
    }
  }

  console.log('\n========================================');
  console.log(`Mock Test 2 Summary`);
  console.log(`Assigned: ${qIds.length}`);
  console.log(`Valid: ${validCount}`);
  console.log(`Invalid: ${invalidCount}`);
  console.log('========================================');

  await mongoose.disconnect();
}

diagnoseMockTest2().catch(console.error);

