const mongoose = require('mongoose');
require('dotenv').config();

async function inspect() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(uri);

  const MockTest = mongoose.model('MockTest', new mongoose.Schema({}, { strict: false }), 'mocktests');
  const Attempt = mongoose.model('Attempt', new mongoose.Schema({}, { strict: false }), 'testattempts');

  const mockTest = await MockTest.findOne({ _id: new mongoose.Types.ObjectId('6b13d94a4a508c093bf7374b') });
  const attempt = await Attempt.findOne({ _id: new mongoose.Types.ObjectId('6b13e718cb95c4e676cc27e3') });

  console.log('--- MockTest ---');
  console.log(JSON.stringify(mockTest, null, 2));

  console.log('\n--- Attempt ---');
  console.log(JSON.stringify(attempt, null, 2));

  await mongoose.disconnect();
}

inspect().catch(console.error);
