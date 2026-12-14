const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const pids = [
    '6b164d20d6e28f8f9b88b156',
    '6b164d20d6e28f8f9b88b159',
    '6b164d20d6e28f8f9b88b15c',
    '6b164d20d6e28f8f9b88b15f',
    '6b164d20d6e28f8f9b88b162'
  ];

  for (const id of pids) {
    const res = await col.updateOne(
      { _id: new mongoose.Types.ObjectId(id) },
      { $set: { isActive: false, isPublished: false, qualityStatus: 'QUARANTINED' } }
    );
    console.log('Quarantined ID:', id, 'Modified:', res.modifiedCount);
  }

  const pyqPhysics = await col.find({ subject: { $regex: /physics/i }, $or: [{ isPYQ: true }, { questionType: 'PYQ' }] }).toArray();
  const activePub = pyqPhysics.filter(p => p.isActive === true && p.isPublished === true);
  console.log('Active & Published Physics PYQs after quarantining placeholders:', activePub.length);

  const chapters = {};
  activePub.forEach(p => {
    chapters[p.chapter] = (chapters[p.chapter] || 0) + 1;
  });
  console.log('Active Chapter Distribution:', chapters);

  await mongoose.disconnect();
}
run();
