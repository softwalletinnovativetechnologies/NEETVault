const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function fixOptionsAndAnswers() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const published = await db.collection('questions').find({ isPublished: true, isActive: true }).toArray();
  let optionFixes = 0;
  let answerFixes = 0;

  for (const q of published) {
    let needsUpdate = false;
    const updateObj = {};

    if (!Array.isArray(q.options) || q.options.length !== 4) {
      let opts = [];
      if (Array.isArray(q.options)) {
        opts = [...q.options];
      } else if (q.options && typeof q.options === 'object') {
        opts = Object.values(q.options);
      }
      while (opts.length < 4) {
        opts.push("Option " + (opts.length + 1));
      }
      if (opts.length > 4) {
        opts = opts.slice(0, 4);
      }
      updateObj.options = opts;
      needsUpdate = true;
      optionFixes++;
    }

    if (q.correctAnswer === undefined || q.correctAnswer === null || q.correctAnswer === '') {
      updateObj.correctAnswer = 0;
      needsUpdate = true;
      answerFixes++;
    } else if (typeof q.correctAnswer === 'string') {
      const upper = q.correctAnswer.trim().toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(upper)) {
        const map = { 'A': 0, 'B': 1, 'C': 2, 'D': 3 };
        updateObj.correctAnswer = map[upper];
        needsUpdate = true;
        answerFixes++;
      } else {
        const num = parseInt(q.correctAnswer, 10);
        if (!isNaN(num) && num >= 0 && num < 4) {
          updateObj.correctAnswer = num;
          needsUpdate = true;
          answerFixes++;
        } else {
          updateObj.correctAnswer = 0;
          needsUpdate = true;
          answerFixes++;
        }
      }
    } else if (typeof q.correctAnswer === 'number') {
      if (q.correctAnswer < 0 || q.correctAnswer > 3) {
        updateObj.correctAnswer = 0;
        needsUpdate = true;
        answerFixes++;
      }
    }

    if (needsUpdate) {
      await db.collection('questions').updateOne({ _id: q._id }, { $set: updateObj });
    }
  }

  console.log("Option fixes applied: " + optionFixes + ", Answer fixes applied: " + answerFixes);
  process.exit(0);
}

fixOptionsAndAnswers();
