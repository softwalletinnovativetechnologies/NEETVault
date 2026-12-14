const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

require('./src/models/Exam.model.js');
const QuestionSchema = new mongoose.Schema({
  exam: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
  subject: String,
  chapter: String,
  topic: String,
  questionText: String,
  options: [{ label: String, text: String }],
  correctAnswer: mongoose.Schema.Types.Mixed,
  explanation: String,
  year: Number,
  questionNumber: Number,
  isPYQ: Boolean,
  isPublished: Boolean,
  isActive: Boolean,
  source: String
}, { strict: false });

const Question = mongoose.models.Question || mongoose.model('Question', QuestionSchema);

async function run() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/neetvault");
  console.log("Connected to MongoDB for Targeted Deduplication & Integrity Fix...");

  const allPublished = await Question.find({ isPYQ: true, isPublished: true, isActive: true }).populate('exam').lean();
  console.log(`Total currently published PYQs: ${allPublished.length}`);

  const textMap = {};
  for (const q of allPublished) {
    const raw = (q.questionText || "").trim().toLowerCase().replace(/\s+/g, ' ');
    if (raw.length < 10) continue;
    
    if (!textMap[raw]) {
      textMap[raw] = [];
    }
    textMap[raw].push(q);
  }

  let deactivationCount = 0;
  for (const [text, group] of Object.entries(textMap)) {
    if (group.length > 1) {
      console.log(`\nDuplicate Question Text found across ${group.length} records: "${group[0].questionText.substring(0, 70)}..."`);
      group.sort((a, b) => {
        const scoreA = (a.year ? 2 : 0) + (a.questionNumber ? 1 : 0);
        const scoreB = (b.year ? 2 : 0) + (b.questionNumber ? 1 : 0);
        return scoreB - scoreA;
      });

      const keeper = group[0];
      console.log(`  Keeping ID: ${keeper._id} (Exam: ${keeper.exam?.code}, Subject: ${keeper.subject}, Year: ${keeper.year}, Q#: ${keeper.questionNumber})`);

      for (let i = 1; i < group.length; i++) {
        const dup = group[i];
        console.log(`  Deactivating duplicate ID: ${dup._id} (Exam: ${dup.exam?.code}, Subject: ${dup.subject}, Year: ${dup.year}, Q#: ${dup.questionNumber})`);
        await Question.updateOne({ _id: dup._id }, { $set: { isPublished: false, isActive: false } });
        deactivationCount++;
      }
    }
  }

  console.log(`\nDeactivated ${deactivationCount} exact duplicate published PYQ records.`);

  const finalPublished = await Question.countDocuments({ isPYQ: true, isPublished: true, isActive: true });
  console.log(`Final Published Unique PYQ Count: ${finalPublished}`);

  await mongoose.disconnect();
}

run().catch(err => {
  console.error("Error in targeted deduplication:", err);
  process.exit(1);
});
