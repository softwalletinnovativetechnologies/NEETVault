import mongoose from 'mongoose';
import dotenv from 'dotenv';
import MockTest from './backend/src/models/MockTest.model.js';
import Question from './backend/src/models/Question.model.js';
import Exam from './backend/src/models/Exam.model.js';

dotenv.config({ path: './backend/.env' });

async function investigate() {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";
    console.log("Connecting to:", mongoUri);
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB successfully.');

    const exams = await Exam.find({}).lean();
    console.log('Exams found:', exams.map(e => ({ id: e._id, name: e.name, code: e.code })));

    const tests = await MockTest.find({}).lean();
    console.log(`Found ${tests.length} mock tests.`);

    for (const test of tests) {
      console.log(`\n--------------------------------------------------`);
      console.log(`Mock Test ID: ${test._id}`);
      console.log(`Title: ${test.title}`);
      console.log(`Exam ID: ${test.exam}`);
      console.log(`Question IDs count: ${test.questions ? test.questions.length : 0}`);

      const actualQuestions = await Question.find({ _id: { $in: test.questions } }).lean();
      console.log(`Fetched actual questions count: ${actualQuestions.length}`);

      let invalidCount = 0;
      actualQuestions.forEach((q, idx) => {
        const hasOptions = q.options && q.options.length >= 4;
        const isDescriptive = q.type === 'descriptive' || q.questionType === 'descriptive' || !hasOptions;
        const examCode = q.examCode || 'unknown';
        
        if (isDescriptive || !hasOptions || q.correctAnswer === undefined || q.correctAnswer === null) {
          invalidCount++;
          console.log(`  [${idx}] INVALID Q ID: ${q._id}`);
          console.log(q.questionText ? `       Text: ${q.questionText.substring(0, 60)}...` : '       Text: [Missing]');
          console.log(`       Type: ${q.type || q.questionType}, Options: ${q.options ? q.options.length : 0}, CorrectAnswer: ${q.correctAnswer}, ExamCode: ${examCode}`);
        }
      });
      console.log(`Invalid/Descriptive questions in this test: ${invalidCount}`);
    }

    await mongoose.disconnect();
  } catch (err) {
    console.error('Error during investigation:', err);
  }
}

investigate();
