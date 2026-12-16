import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const r1 = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId('6b1be4a1c1c197e1ea9916c0') });
  console.log('Record 16c0:', r1);

  const r2 = await db.collection('questions').findOne({ _id: new mongoose.Types.ObjectId('6b11491f8886ec1fcd2defab') });
  console.log('Record defab:', r2);

  process.exit(0);
}
run();
