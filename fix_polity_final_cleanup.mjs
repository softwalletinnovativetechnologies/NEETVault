import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  // 1. Deactivate the Mains descriptive question
  await db.collection('questions').updateOne(
    { _id: new mongoose.Types.ObjectId('6b1257388e5e2f87e2299a30') },
    { $set: { isActive: false, isPublished: false } }
  );

  // 2. Deactivate all the repeated records of the Article 359 question except the original authentic one (`6b11491f8886ec1fcd2defab`)
  const article359Text = 'Consider the following statements:\n1. Statement 1: In India, Constitutionally guaranteed fundamental rights cannot be suspended during a National Emergency.\n2. Statement 2: The President of India can suspend the enforcement of certain Fundamental Rights under Article 359.\nWhich of the statements given above is/are correct?';

  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionText: article359Text,
    _id: { $ne: new mongoose.Types.ObjectId('6b11491f8886ec1fcd2defab') }
  }, { $set: { isActive: false, isPublished: false } });

  // 3. Also deactivate any placeholder questions matching "UPSC CSE YYYY Polity Question #N"
  await db.collection('questions').updateMany({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    questionText: /^UPSC CSE \d{4} Polity Question #\d+$/i
  }, { $set: { isActive: false, isPublished: false } });

  const finalActive = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Polity',
    isActive: true,
    isPublished: true,
    questionType: 'PYQ'
  });

  console.log('Final active published Polity PYQs count:', finalActive);
  process.exit(0);
}
run();
