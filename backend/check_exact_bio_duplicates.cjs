const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }), 'questions');

  const docs = await Question.find({ subject: 'Biology', questionType: 'PYQ', isActive: true, isPublished: true }).lean();
  console.log('Inspecting active docs:', docs.length);

  const seen = new Map();
  let duplicates = 0;
  const normalize = (t) => (t || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  for (const q of docs) {
    const norm = normalize(q.questionText);
    if (seen.has(norm)) {
      duplicates++;
      console.log(`Duplicate found: ID ${q._id} matches ID ${seen.get(norm)} -> Text: ${(q.questionText || '').substring(0, 60)}`);
    } else {
      seen.set(norm, q._id);
    }
  }

  console.log('Total exact normalized duplicates among active docs:', duplicates);
  process.exit(0);
}

run();
