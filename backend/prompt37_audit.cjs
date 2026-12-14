import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), 'backend', '.env') });

async function runPrompt37Audit() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  console.log("=== PROMPT 37: ACTUAL CHEMISTRY PYQ DATABASE COUNT VERIFICATION ===");
  console.log("Database name:", db.databaseName);

  const allChemistryDocs = await questions.countDocuments({ subject: 'Chemistry' });
  const neetUgChemistryDocs = await questions.countDocuments({ subject: 'Chemistry', examCode: 'NEET_UG' });
  const neetUgChemistryPyqs = await questions.countDocuments({ subject: 'Chemistry', examCode: 'NEET_UG', questionType: 'PYQ' });
  const activeChemPyqs = await questions.countDocuments({ subject: 'Chemistry', questionType: 'PYQ', isActive: true });
  const inactiveChemPyqs = await questions.countDocuments({ subject: 'Chemistry', questionType: 'PYQ', isActive: false });
  const publishedChemPyqs = await questions.countDocuments({ subject: 'Chemistry', questionType: 'PYQ', isPublished: true });
  const unpublishedChemPyqs = await questions.countDocuments({ subject: 'Chemistry', questionType: 'PYQ', isPublished: false });
  const activePubChemPyqs = await questions.countDocuments({ subject: 'Chemistry', questionType: 'PYQ', isActive: true, isPublished: true });
  const activePubNeetChemPyqs = await questions.countDocuments({ subject: 'Chemistry', examCode: 'NEET_UG', questionType: 'PYQ', isActive: true, isPublished: true });
  const inactiveUnpubChemPyqs = await questions.countDocuments({ subject: 'Chemistry', questionType: 'PYQ', isActive: false, isPublished: false });
  const distinctChemPyqIds = await questions.distinct('_id', { subject: 'Chemistry', questionType: 'PYQ' });

  console.table({
    "All Chemistry documents": allChemistryDocs,
    "NEET UG Chemistry documents": neetUgChemistryDocs,
    "NEET UG Chemistry PYQ documents": neetUgChemistryPyqs,
    "Active Chemistry PYQs": activeChemPyqs,
    "Inactive Chemistry PYQs": inactiveChemPyqs,
    "Published Chemistry PYQs": publishedChemPyqs,
    "Unpublished Chemistry PYQs": unpublishedChemPyqs,
    "Active AND published Chemistry PYQs": activePubChemPyqs,
    "Active AND published NEET UG Chemistry PYQs": activePubNeetChemPyqs,
    "Inactive AND unpublished Chemistry PYQs": inactiveUnpubChemPyqs,
    "Distinct Chemistry PYQ document IDs": distinctChemPyqIds.length
  });

  const chemBreakdown = await questions.aggregate([
    { $match: { subject: 'Chemistry' } },
    { $group: { _id: { examCode: '$examCode', questionType: '$questionType', isPYQ: '$isPYQ', isActive: '$isActive', isPublished: '$isPublished' }, count: { $sum: 1 } } }
  ]).toArray();
  console.log("Chemistry breakdown:", JSON.stringify(chemBreakdown, null, 2));

  const publishedRecords = await questions.find({
    examCode: 'NEET_UG',
    subject: 'Chemistry',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true
  }).toArray();

  console.log(`\nFound ${publishedRecords.length} published NEET UG Chemistry PYQs.`);
  
  const texts = new Set();
  const textCountMap = {};
  const textAndOptionsMap = {};

  for (const r of publishedRecords) {
    const txt = (r.questionText || '').trim();
    texts.add(txt);
    textCountMap[txt] = (textCountMap[txt] || 0) + 1;

    const optStr = JSON.stringify((r.options || []).map(o => ({ label: o.label, text: (o.text || '').trim() })));
    const textOptKey = txt + '|||' + optStr;
    textAndOptionsMap[textOptKey] = (textAndOptionsMap[textOptKey] || 0) + 1;

    console.log(`ID: ${r._id} | Q#:${r.questionNumber} | Yr:${r.examYear} | Ch:${r.chapter} | Exam:${r.examCode} | Act:${r.isActive} | Pub:${r.isPublished} | Text: ${txt.slice(0, 60)}...`);
  }

  console.log("\nDistinct normalized question texts among 48 published records:", texts.size);
  
  const dupTexts = Object.entries(textCountMap).filter(([t, count]) => count > 1);
  console.log("Duplicate question-text groups:", dupTexts);

  const dupTextOpts = Object.entries(textAndOptionsMap).filter(([k, count]) => count > 1);
  console.log("Duplicate question-text plus options groups:", dupTextOpts);

  const yearOnlyAgg = await questions.aggregate([
    { $match: { examCode: 'NEET_UG', subject: 'Chemistry', questionType: 'PYQ', isActive: true, isPublished: true } },
    { $group: { _id: '$examYear', count: { $sum: 1 } } },
    { $sort: { '_id': 1 } }
  ]).toArray();
  console.log("Year-wise counts:", yearOnlyAgg);

  const chapterOnlyAgg = await questions.aggregate([
    { $match: { examCode: 'NEET_UG', subject: 'Chemistry', questionType: 'PYQ', isActive: true, isPublished: true } },
    { $group: { _id: '$chapter', count: { $sum: 1 } } },
    { $sort: { 'count': -1 } }
  ]).toArray();
  console.log("Chapter-wise counts:", chapterOnlyAgg);

  await mongoose.disconnect();
}

runPrompt37Audit().catch(err => {
  console.error("Error in Prompt 37 audit:", err);
  process.exit(1);
});
