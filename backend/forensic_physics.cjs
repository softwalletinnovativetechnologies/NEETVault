const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function forensicAuditPhysics() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const neetPhys = await db.collection('questions').find({ subject: 'Physics', examCode: 'NEET_UG' }).toArray();
  const pyqs = neetPhys.filter(q => q.questionType === 'PYQ');

  console.log(`Total NEET UG Physics PYQs: ${pyqs.length}`);

  // Let's inspect sources, years, and patterns
  const sourceMap = {};
  const yearMap = {};
  const activePublishedCounts = pyqs.filter(q => q.isActive && q.isPublished).length;
  console.log(`Currently active & published PYQs: ${activePublishedCounts}`);

  pyqs.forEach(q => {
    const src = q.source || 'UNKNOWN';
    sourceMap[src] = (sourceMap[src] || 0) + 1;
    const yr = q.year || 'UNKNOWN';
    yearMap[yr] = (yearMap[yr] || 0) + 1;
  });

  console.log('Sources:', sourceMap);
  console.log('Years:', yearMap);

  // Let's check how Chemistry PYQs were handled or what scripts exist in backend
  const fs = require('fs');
  const files = fs.readdirSync('backend');
  const chemScripts = files.filter(f => f.includes('chem') || f.includes('repair') || f.includes('audit'));
  console.log('Relevant audit/repair scripts in backend:', chemScripts.slice(0, 20));

  await mongoose.disconnect();
}

forensicAuditPhysics().catch(console.error);
