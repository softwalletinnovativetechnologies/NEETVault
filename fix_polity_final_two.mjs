import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;

  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }, {
    $set: { isActive: false, isPublished: false }
  });

  const retainIds = [
    new mongoose.Types.ObjectId('6b11491f8886ec1fcd2defab') // Authentic GS1 Prelims PYQ
  ];

  await db.collection('questions').updateMany({
    _id: { $in: retainIds }
  }, {
    $set: {
      isActive: true,
      isPublished: true,
      questionType: 'PYQ',
      isPYQ: true
    }
  });

  const finalCount = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    isActive: true,
    isPublished: true
  });

  console.log('Final active published Polity count:', finalCount);
  process.exit(0);
}

run();
