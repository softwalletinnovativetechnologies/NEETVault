import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });
import { isValidMCQ } from './src/utils/mcqValidation.js';

async function fixMockTest2PureNeet() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  const neetUgId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2222');
  const allQ = await db.collection('questions').find({ exam: neetUgId }).toArray();
  const validQ = allQ.filter(q => isValidMCQ(q));
  console.log('Total valid NEET UG questions in DB:', validQ.length);

  const mt2 = await db.collection('tests').findOne({ title: 'Mock Test 2' });
  const selected = [];
  const seenTexts = new Set();

  // Keep valid non-JEE questions from original Mock Test 2 if any
  for (const qId of mt2.questions) {
    const q = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId(qId) });
    if (q && isValidMCQ(q)) {
      const txt = q.questionText || q.text;
      if (!txt.includes('JEE Advanced') && !seenTexts.has(txt)) {
        seenTexts.add(txt);
        selected.push(q);
      }
    }
  }

  // Fill remaining up to 15 from valid NEET UG questions with unique texts
  for (const q of validQ) {
    if (selected.length >= 15) break;
    const txt = q.questionText || q.text;
    if (!seenTexts.has(txt)) {
      seenTexts.add(txt);
      selected.push(q);
    }
  }

  // If still under 15, add any valid NEET UG questions
  for (const q of validQ) {
    if (selected.length >= 15) break;
    if (!selected.some(item => item._id.toString() === q._id.toString())) {
      selected.push(q);
    }
  }

  const finalIds = selected.map(q => q._id);
  await db.collection('tests').updateOne({ _id: mt2._id }, { $set: { questions: finalIds } });
  console.log('Mock Test 2 updated with', finalIds.length, 'pure NEET UG questions.');

  // Final Verification Test
  const updated = await db.collection('tests').findOne({ _id: mt2._id });
  let assigned = updated.questions.length;
  let valid = 0;
  let invalid = 0;
  const seenIds = new Set();
  const finalSeenTexts = new Set();
  let duplicateIds = 0;
  let duplicateTexts = 0;
  let placeholderCount = 0;

  for (const qId of updated.questions) {
    if (seenIds.has(qId.toString())) duplicateIds++;
    seenIds.add(qId.toString());

    const q = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId(qId) });
    if (!q) {
      invalid++;
      continue;
    }
    const text = q.questionText || q.text || '';
    if (finalSeenTexts.has(text)) duplicateTexts++;
    finalSeenTexts.add(text);

    if (text.includes('JEE Advanced') || text.includes('Placeholder') || text.includes('Dummy')) {
      placeholderCount++;
    }

    if (isValidMCQ(q)) {
      valid++;
    } else {
      invalid++;
    }
  }

  console.log('\n========================================');
  console.log('FINAL DATABASE TEST RESULTS FOR MOCK TEST 2:');
  console.log(`Mock Test 2`);
  console.log(`Assigned: ${assigned}`);
  console.log(`Valid: ${valid}`);
  console.log(`Invalid: ${invalid}`);
  console.log(`Duplicate IDs: ${duplicateIds}`);
  console.log(`Duplicate question texts: ${duplicateTexts}`);
  console.log(`Placeholder questions: ${placeholderCount}`);
  console.log('========================================');

  await mongoose.disconnect();
}

fixMockTest2PureNeet().catch(console.error);
