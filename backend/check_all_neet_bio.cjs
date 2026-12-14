const mongoose = require('mongoose');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const all = await col.find({ examCode: 'NEET_UG', subject: /biology/i }).toArray();
  console.log('Total NEET Biology (all types):', all.length);

  const byType = {};
  all.forEach(q => {
    byType[q.questionType] = (byType[q.questionType] || 0) + 1;
  });
  console.log('Breakdown by questionType:', byType);

  const pyqAll = await col.find({ examCode: 'NEET_UG', questionType: 'PYQ' }).toArray();
  console.log('Total NEET PYQ (all subjects):', pyqAll.length);
  const pyqSubjects = {};
  pyqAll.forEach(q => {
    pyqSubjects[q.subject] = (pyqSubjects[q.subject] || 0) + 1;
  });
  console.log('NEET PYQ by subject:', pyqSubjects);

  mongoose.disconnect();
}
run();
