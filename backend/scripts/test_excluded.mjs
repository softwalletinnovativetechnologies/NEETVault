import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });

async function testExcluded() {
  await mongoose.connect(process.env.MONGO_URI);
  const Q = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  const filter = {
    questionType: 'PYQ',
    isActive: true,
    isPublished: true,
    examCode: 'UPSC_CSE',
    subject: 'History'
  };
  const docs = await Q.find(filter).lean();
  const blockerFilter = {
    ...filter,
    $and: [
      { questionText: { $exists: true, $nin: ['', null] } },
      { questionText: { $not: /JEE Advanced|reaction sequence|physical scenario|Mock Question/i } },
      { questionText: { $not: /^NEET \d{4} (Chemistry|Physics|Biology) Question #\d+$/i } },
      { questionText: { $regex: /^.{5,}$/ } },
      { source: { $not: /JEE Advanced/i } }
    ]
  };
  const blockerDocs = await Q.find(blockerFilter).lean();
  console.log('Total without blocker:', docs.length);
  console.log('Total with blocker:', blockerDocs.length);
  const blockerIds = new Set(blockerDocs.map(d => d._id.toString()));
  for (const d of docs) {
    if (!blockerIds.has(d._id.toString())) {
      console.log('Excluded record:', d._id, 'source:', d.source, 'text:', d.questionText?.substring(0, 60));
    }
  }
  process.exit(0);
}

testExcluded();
