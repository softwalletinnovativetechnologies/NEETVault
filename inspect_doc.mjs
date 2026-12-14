import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  const q = await Question.findById('6b164ca8730352ac28db5776').lean();
  console.log('Math PYQ document:', JSON.stringify(q, null, 2));
  process.exit(0);
}
run();
