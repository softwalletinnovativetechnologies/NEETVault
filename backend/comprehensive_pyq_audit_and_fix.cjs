const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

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
const Exam = mongoose.models.Exam || mongoose.model('Exam', new mongoose.Schema({}, { strict: false }));

async function run() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/neetvault");
  console.log("Connected to MongoDB for Comprehensive PYQ Audit and Repair...");

  const allQuestions = await Question.find({}).populate('exam').lean();
  console.log(`Total questions in database: ${allQuestions.length}`);

  let publishedPyqs = allQuestions.filter(q => q.isPYQ === true && q.isPublished === true && q.isActive === true);
  console.log(`Total currently published PYQs: ${publishedPyqs.length}`);

  // Group by subject and examination
  const subjectBreakdown = {};
  for (const q of publishedPyqs) {
    const examCode = q.exam?.code || 'UNKNOWN';
    const subject = q.subject || 'Unknown';
    const key = `${examCode} | ${subject}`;
    subjectBreakdown[key] = (subjectBreakdown[key] || 0) + 1;
  }

  console.log("\n--- Published PYQs Breakdown by Exam & Subject ---");
  for (const [k, v] of Object.entries(subjectBreakdown)) {
    console.log(`  ${k}: ${v}`);
  }

  // Check for duplicate question texts within same exam + subject + year
  const duplicateMap = {};
  for (const q of publishedPyqs) {
    const textNorm = (q.questionText || "").trim().toLowerCase().replace(/\s+/g, ' ');
    const examCode = q.exam?.code || 'UNKNOWN';
    const subject = q.subject || 'Unknown';
    const year = q.year || 0;
    const key = `${examCode}_${subject}_${year}_${textNorm}`;
    
    if (!duplicateMap[key]) {
      duplicateMap[key] = [];
    }
    duplicateMap[key].push(q);
  }

  let dupGroups = 0;
  for (const [k, group] of Object.entries(duplicateMap)) {
    if (group.length > 1) {
      dupGroups++;
      console.log(`\nDuplicate Group #${dupGroups}: ${group.length} records for text: "${group[0].questionText.substring(0, 60)}..."`);
      // Keep first, archive/deactivate rest
      for (let i = 1; i < group.length; i++) {
        const dupId = group[i]._id;
        console.log(`  -> Deactivating duplicate ID: ${dupId} (Year: ${group[i].year}, Q#: ${group[i].questionNumber})`);
        await Question.updateOne({ _id: dupId }, { $set: { isPublished: false, isActive: false } });
      }
    }
  }

  console.log(`\nDuplicate cleanup complete. Total duplicate groups resolved: ${dupGroups}`);

  // Re-verify counts after cleanup
  const finalPublished = await Question.find({ isPYQ: true, isPublished: true, isActive: true }).populate('exam').lean();
  console.log(`\nFinal Published PYQs Count: ${finalPublished.length}`);

  const finalBreakdown = {};
  for (const q of finalPublished) {
    const examCode = q.exam?.code || 'UNKNOWN';
    const subject = q.subject || 'Unknown';
    const key = `${examCode} | ${subject}`;
    finalBreakdown[key] = (finalBreakdown[key] || 0) + 1;
  }
  for (const [k, v] of Object.entries(finalBreakdown)) {
    console.log(`  ${k}: ${v}`);
  }

  await mongoose.disconnect();
}

run().catch(err => {
  console.error("Error in PYQ Audit and Repair:", err);
  process.exit(1);
});
