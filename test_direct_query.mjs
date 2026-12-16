import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const count = await mongoose.connection.db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true
  });
  console.log('Direct MongoDB driver count:', count);
  const items = await mongoose.connection.db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true
  }).toArray();
  items.forEach(q => console.log(' -', q._id, q.examYear, q.questionNumber, q.questionText?.substring(0, 40)));
  process.exit(0);
}
test();
