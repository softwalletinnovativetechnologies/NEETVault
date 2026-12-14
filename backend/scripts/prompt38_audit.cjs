const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function audit() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const docs = await Question.find({ subject: 'Biology', questionType: 'PYQ' }).lean();
  const activePub = docs.filter(d => d.isActive && d.isPublished);
  
  let traceable = 0;
  let lacking = 0;
  
  activePub.forEach(d => {
    if (d.source && d.source.includes('Official')) {
      traceable++;
    } else {
      lacking++;
    }
  });
  
  console.log('Traceable (source includes Official):', traceable);
  console.log('Lacking:', lacking);
  
  // Let's check various source values
  const sourceCounts = {};
  activePub.forEach(d => {
    const s = d.source || 'NULL/EMPTY';
    sourceCounts[s] = (sourceCounts[s] || 0) + 1;
  });
  console.log('Source counts:', sourceCounts);
  
  await mongoose.disconnect();
}

audit().catch(console.error);

