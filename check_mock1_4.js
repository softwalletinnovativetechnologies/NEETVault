import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });
import mongoose from 'mongoose';
import MockTest from './backend/src/models/MockTest.model.js';
import Question from './backend/src/models/Question.model.js';
import { isValidMCQ, getMCQRejectionReason } from './backend/src/utils/mcqValidation.js';

async function checkMockTests1to4() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;

  const testNames = ['Mock Test 1', 'Mock Test 2', 'Mock Test 3', 'Mock Test 4'];
  const tests = await db.collection('tests').find({ title: { $in: testNames } }).toArray();

  console.log('Found mock tests:', tests.length);
  const allIds = new Set();
  const allTexts = new Set();

  for (const t of tests) {
    console.log(`\n==================== ${t.title} (ID: ${t._id}) ====================`);
    let validCount = 0;
    const qIds = t.questions || [];
    console.log('Assigned question count:', qIds.length);
    for (const qId of qIds) {
      const q = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId(qId) });
      if (!q) {
        console.log(`  ❌ Q ID ${qId}: NOT FOUND IN DB`);
        continue;
      }
      const valid = isValidMCQ(q);
      const reason = getMCQRejectionReason(q);
      const text = q.questionText || q.text || '';
      console.log(`  Q ID ${qId} | Valid: ${valid} | Reason: ${reason} | Text: ${text.substring(0, 50)}...`);
      if (valid) {
        validCount++;
        if (allIds.has(qId.toString())) {
          console.log(`    ⚠️ DUPLICATE QUESTION ID ACROSS TESTS: ${qId}`);
        }
        allIds.add(qId.toString());
        const normText = text.trim().toLowerCase();
        if (allTexts.has(normText)) {
          console.log(`    ⚠️ DUPLICATE QUESTION TEXT ACROSS TESTS: ${text.substring(0, 40)}`);
        }
        allTexts.add(normText);
      }
    }
    console.log(`  --> Valid questions in ${t.title}: ${validCount}/15`);
  }

  console.log('\n================ SUMMARY ACROSS MOCK TESTS 1-4 ================');
  console.log('Total unique valid question IDs:', allIds.size);
  console.log('Total unique valid question texts:', allTexts.size);

  await mongoose.disconnect();
}

checkMockTests1to4().catch(console.error);
