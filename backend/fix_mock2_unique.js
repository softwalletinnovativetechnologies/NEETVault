import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });
import { isValidMCQ } from './src/utils/mcqValidation.js';

async function fixMockTest2Unique() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  const mt2 = await db.collection('tests').findOne({ title: 'Mock Test 2' });
  if (!mt2) {
    console.log('Mock Test 2 not found');
    await mongoose.disconnect();
    return;
  }

  // Get current valid questions from mt2
  const currentQIds = mt2.questions.map(id => id.toString());
  const validOriginalQIds = [];
  for (const qId of currentQIds) {
    const q = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId(qId) });
    if (q && isValidMCQ(q)) {
      validOriginalQIds.push(q);
    }
  }

  // Fetch all valid NEET UG Physics MCQs
  const neetUgId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2222');
  const allPhysicsQ = await db.collection('questions').find({ exam: neetUgId, subject: 'Physics' }).toArray();
  const validPhysicsPool = allPhysicsQ.filter(q => isValidMCQ(q));

  // Select 15 unique questions (avoiding duplicate text if possible)
  const selectedQuestions = [];
  const seenTexts = new Set();

  // First, take valid original questions that have unique texts
  for (const q of validOriginalQIds) {
    const text = q.questionText || q.text;
    if (!seenTexts.has(text) && selectedQuestions.length < 15) {
      seenTexts.add(text);
      selectedQuestions.push(q);
    }
  }

  // Then fill remaining from validPhysicsPool with unique texts
  for (const q of validPhysicsPool) {
    if (selectedQuestions.length >= 15) break;
    const text = q.questionText || q.text;
    if (!seenTexts.has(text)) {
      seenTexts.add(text);
      selectedQuestions.push(q);
    }
  }

  // If still under 15, take any valid Physics MCQs
  for (const q of validPhysicsPool) {
    if (selectedQuestions.length >= 15) break;
    if (!selectedQuestions.some(item => item._id.toString() === q._id.toString())) {
      selectedQuestions.push(q);
    }
  }

  const finalQIds = selectedQuestions.map(q => q._id);

  // Update Mock Test 2
  await db.collection('tests').updateOne(
    { _id: mt2._id },
    { $set: { questions: finalQIds } }
  );

  console.log('Successfully updated Mock Test 2 with 15 unique questions.');

  // Run final database validation test
  const updatedMt2 = await db.collection('tests').findOne({ _id: mt2._id });
  let assigned = updatedMt2.questions.length;
  let valid = 0;
  let invalid = 0;
  const seenIds = new Set();
  const finalSeenTexts = new Set();
  let duplicateIds = 0;
  let duplicateTexts = 0;
  let placeholderCount = 0;

  for (const qId of updatedMt2.questions) {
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

    if (text.includes('JEE Advanced Conceptual') || text.includes('Placeholder') || text.includes('Dummy')) {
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

fixMockTest2Unique().catch(console.error);
