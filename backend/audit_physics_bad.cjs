const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const invalid = await Question.find({ subject: 'Physics', questionType: 'PYQ', isPublished: true, isActive: true }).lean();
  const bad = invalid.filter(q => !q.options || q.options.length !== 4 || q.options.some(o => !o.text));
  console.log('Bad option count:', bad.length, bad.map(q => q._id));

  await mongoose.disconnect();
}
run();
