const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function auditPhysics() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const totalPhys = await db.collection('questions').countDocuments({ subject: 'Physics' });
  console.log('Total Physics records across all exams:', totalPhys);

  const neetPhys = await db.collection('questions').find({ subject: 'Physics', examCode: 'NEET_UG' }).toArray();
  console.log('Total NEET UG Physics records:', neetPhys.length);

  const breakdown = {};
  neetPhys.forEach(q => {
    const k = `type:${q.questionType}|pub:${q.isPublished}|act:${q.isActive}|status:${q.qualityStatus || 'none'}|year:${q.year || 'none'}`;
    breakdown[k] = (breakdown[k] || 0) + 1;
  });

  console.log('NEET UG Physics Breakdown:');
  for (const [k, count] of Object.entries(breakdown)) {
    console.log(`  ${k}: ${count}`);
  }

  // Check unique questions / text duplicates / placeholders
  const pyqs = neetPhys.filter(q => q.questionType === 'PYQ');
  console.log('Total NEET UG Physics PYQs:', pyqs.length);

  await mongoose.disconnect();
}

auditPhysics().catch(console.error);
