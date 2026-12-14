import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  const docs = await Question.find({ examCode: 'JEE_ADVANCED', subject: 'Mathematics', questionType: 'PYQ' }).lean();
  let validCount = 0;
  docs.forEach((q, idx) => {
    const isPlaceholder = (q.questionText || '').includes('Question #') || (q.options && q.options[0] && q.options[0].text === 'Option A');
    if (!isPlaceholder) {
      validCount++;
      console.log('[' + idx + '] id: ' + q._id + ', active: ' + q.isActive + ', published: ' + q.isPublished + ', text: ' + q.questionText);
    }
  });
  console.log('Total valid non-placeholder Mathematics PYQs:', validCount);
  process.exit(0);
}
run();
