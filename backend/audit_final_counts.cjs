const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const col = mongoose.connection.db.collection('questions');

  const subjects = [
    'Economy', 'Biology', 'Chemistry', 'Environment', 
    'General Studies Paper I', 'General Studies Paper II', 
    'General Studies Paper III', 'General Studies Paper IV', 
    'Geography', 'History', 'Mathematics', 'Physics', 'Polity'
  ];

  console.log('| Subject | Published Count | Unpublished Valid | Invalid Placeholders | Total |');
  console.log('|---|---|---|---|---|');

  for (const subj of subjects) {
    const total = await col.countDocuments({ subject: subj });
    const pub = await col.countDocuments({ subject: subj, isPublished: true, isActive: true });
    const invalid = await col.countDocuments({ subject: subj, questionText: { $regex: /^UPSC CSE|UPSC Civil Services|Question #/ } });
    const unpubValid = total - pub - invalid;
    console.log(`| ${subj} | ${pub} | ${Math.max(0, unpubValid)} | ${invalid} | ${total} |`);
  }

  process.exit(0);
}
run();
