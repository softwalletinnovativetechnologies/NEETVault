import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });

import MockTest from './backend/src/models/MockTest.model.js';
import Question from './backend/src/models/Question.model.js';
import Exam from './backend/src/models/Exam.model.js';

async function audit() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault';
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log('Connected to DB successfully:', uri);

  // Directly use native collection to avoid buffering timeout issues
  const db = mongoose.connection.db;
  const testsRaw = await db.collection('tests').find({}).toArray();
  console.log(`Found ${testsRaw.length} mock tests.`);

  let totalQuestionsAudited = 0;
  let invalidQuestionsRepaired = 0;
  let missingQuestionsReplaced = 0;

  const report = [];

  for (const test of testsRaw) {
    let examName = 'Unknown';
    if (test.exam) {
      const examDoc = await db.collection('exams').findOne({ _id: new mongoose.Types.ObjectId(test.exam) });
      if (examDoc) {
        examName = examDoc.name || examDoc.code || String(examDoc._id);
      } else {
        examName = String(test.exam);
      }
    }

    const assignedCount = test.questions ? test.questions.length : 0;
    let validCount = 0;
    const newQuestionIds = [];
    let testModified = false;

    if (test.questions && Array.isArray(test.questions)) {
      for (let i = 0; i < test.questions.length; i++) {
        let qId = test.questions[i];
        totalQuestionsAudited++;

        let q = null;
        if (qId) {
          try {
            q = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId(qId) });
          } catch (e) {
            // maybe already ObjectId
            q = await db.collection('questions').findOne({ _id: qId });
          }
        }

        if (!q) {
          missingQuestionsReplaced++;
          testModified = true;
          const replacement = await findValidReplacementNative(db, test.exam, newQuestionIds);
          if (replacement) {
            newQuestionIds.push(replacement._id);
            validCount++;
          }
          continue;
        }

        const has4Opts = q.options && Array.isArray(q.options) && q.options.length === 4 && q.options.every(o => o && o.toString().trim() !== '');
        const hasAns = q.correctAnswer !== undefined && q.correctAnswer !== null && q.correctAnswer !== '';
        const isDescriptive = q.questionType === 'descriptive' || q.type === 'descriptive' || (q.questionText && q.questionText.length > 1000 && !has4Opts);

        if (has4Opts && hasAns && !isDescriptive) {
          validCount++;
          newQuestionIds.push(q._id);
        } else {
          invalidQuestionsRepaired++;
          testModified = true;
          const replacement = await findValidReplacementNative(db, test.exam, newQuestionIds);
          if (replacement) {
            newQuestionIds.push(replacement._id);
            validCount++;
          } else {
            newQuestionIds.push(q._id);
          }
        }
      }
    }

    if (testModified) {
      await db.collection('tests').updateOne(
        { _id: test._id },
        { $set: { questions: newQuestionIds } }
      );
    }

    report.push({
      mockTestId: test._id.toString(),
      title: test.title || 'Untitled',
      exam: examName,
      assigned: assignedCount,
      validFourOption: validCount,
      displayed: newQuestionIds.length,
      status: validCount === assignedCount && assignedCount > 0 ? 'PASS' : 'REPAIRED/CHECK'
    });
  }

  console.log('\n--- AUDIT & REPAIR REPORT TABLE ---');
  console.table(report);

  console.log(`\nSummary:`);
  console.log(`- Total Mock Tests Audited: ${testsRaw.length}`);
  console.log(`- Total Questions Audited: ${totalQuestionsAudited}`);
  console.log(`- Invalid Questions Repaired: ${invalidQuestionsRepaired}`);
  console.log(`- Missing Questions Replaced: ${missingQuestionsReplaced}`);

  await mongoose.disconnect();
}

async function findValidReplacementNative(db, examId, existingIds) {
  let query = {
    _id: { $nin: existingIds },
    options: { $exists: true, $size: 4 },
    correctAnswer: { $exists: true, $ne: null }
  };
  if (examId) {
    try {
      query.exam = new mongoose.Types.ObjectId(examId);
    } catch (e) {
      query.exam = examId;
    }
  }

  let candidate = await db.collection('questions').findOne(query);
  if (candidate) return candidate;

  // Fallback without exam restriction
  delete query.exam;
  return await db.collection('questions').findOne(query);
}

audit().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
