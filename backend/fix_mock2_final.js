import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });
import { isValidMCQ } from './src/utils/mcqValidation.js';

async function fixMockTest2() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  const mt2 = await db.collection('tests').findOne({ title: 'Mock Test 2' });
  if (!mt2) {
    console.log('Mock Test 2 not found');
    await mongoose.disconnect();
    return;
  }

  console.log('Found Mock Test 2:', mt2._id);
  const currentQIds = mt2.questions.map(id => id.toString());

  // Identify valid vs invalid questions in current Mock Test 2
  const validOriginalQIds = [];
  for (const qId of currentQIds) {
    const q = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId(qId) });
    if (q && isValidMCQ(q)) {
      validOriginalQIds.add ? validOriginalQIds.add(qId) : validOriginalQIds.push(qId);
    }
  }

  console.log(`Current valid questions in Mock Test 2: ${validOriginalQIds.length}`);

  // Fetch candidate NEET UG Physics MCQs from database that are valid and not already in Mock Test 2
  const neetUgId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2222');
  const allPhysicsQ = await db.collection('questions').find({ exam: neetUgId, subject: 'Physics' }).toArray();
  const validPhysicsPool = allPhysicsQ.filter(q => isValidMCQ(q) && !currentQIds.includes(q._id.toString()));

  console.log(`Available replacement valid NEET UG Physics MCQs: ${validPhysicsPool.length}`);

  if (validPhysicsPool.length < 2) {
    console.error('Error: Not enough replacement physics questions found.');
    await mongoose.disconnect();
    return;
  }

  // Pick 2 genuine NEET UG Physics questions
  const replacement1 = validPhysicsPool[0];
  const replacement2 = validPhysicsPool[1];

  console.log('Replacement 1 selected:', replacement1._id, replacement1.questionText || replacement1.text);
  console.log('Replacement 2 selected:', replacement2._id, replacement2.questionText || replacement2.text);

  // We want to keep all valid questions from the 13 valid ones, and replace the 2 invalid ones (index 0 and 1)
  // Let's inspect each question in mt2.questions
  const finalQIds = [];
  let replacedCount = 0;

  for (const qId of mt2.questions) {
    const q = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId(qId) });
    if (q && isValidMCQ(q)) {
      finalQIds.push(q._id);
    } else {
      if (replacedCount === 0) {
        finalQIds.push(replacement1._id);
        replacedCount++;
        console.log(`Replaced invalid question ${qId} with ${replacement1._id}`);
      } else if (replacedCount === 1) {
        finalQIds.push(replacement2._id);
        replacedCount++;
        console.log(`Replaced invalid question ${qId} with ${replacement2._id}`);
      }
    }
  }

  // Ensure we have exactly 15 valid unique questions
  if (finalQIds.length < 15) {
    // Add more if needed from validPhysicsPool
    for (const pq of validPhysicsPool) {
      if (finalQIds.length >= 15) break;
      if (!finalQIds.some(id => id.toString() === pq._id.toString())) {
        finalQIds.push(pq._id);
      }
    }
  }

  // Update Mock Test 2 in database
  await db.collection('tests').updateOne(
    { _id: mt2._id },
    { $set: { questions: finalQIds } }
  );

  console.log('Successfully updated Mock Test 2 with 15 questions.');

  // Run final database validation test
  const updatedMt2 = await db.collection('tests').findOne({ _id: mt2._id });
  let assigned = updatedMt2.questions.length;
  let valid = 0;
  let invalid = 0;
  const seenIds = new Set();
  const seenTexts = new Set();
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
    if (seenTexts.has(text)) duplicateTexts++;
    seenTexts.add(text);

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

fixMockTest2().catch(console.error);
