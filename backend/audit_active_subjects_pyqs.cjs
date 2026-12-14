const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const subjects = ['Biology', 'Chemistry', 'Physics', 'Polity', 'History', 'Geography', 'Environment', 'Economy', 'Mathematics', 'General Studies Paper I', 'General Studies Paper II', 'General Studies Paper III', 'General Studies Paper IV'];

  for (const sub of subjects) {
    const questions = await db.collection('questions').find({
      $or: [
        { subject: new RegExp('^' + sub + '$', 'i') },
        { 'subject.name': new RegExp('^' + sub + '$', 'i') }
      ],
      questionType: 'PYQ',
      isActive: true,
      isPublished: true
    }).toArray();

    const textMap = {};
    let duplicates = 0;
    questions.forEach(q => {
      const t = (q.questionText || q.text || '').trim().toLowerCase().replace(/\s+/g, ' ');
      if (t) {
        if (!textMap[t]) {
          textMap[t] = 0;
        }
        textMap[t]++;
        if (textMap[t] > 1) {
          duplicates++;
        }
      }
    });

    console.log(`Subject: ${sub} | Active Unique PYQ records: ${questions.length} | Duplicate active entries: ${duplicates}`);
  }

  process.exit(0);
}
run();
