import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  // Find all Mathematics PYQs
  const docs = await Question.find({ examCode: 'JEE_ADVANCED', subject: 'Mathematics', questionType: 'PYQ' }).lean();
  let activated = 0;
  
  for (const q of docs) {
    const isPlaceholder = (q.questionText || '').includes('Question #') || (q.options && q.options[0] && q.options[0].text === 'Option A');
    if (!isPlaceholder) {
      // Valid authentic PYQ -> ensure isActive: true, isPublished: true, isPYQ: true
      await Question.updateOne({ _id: q._id }, { $set: { isActive: true, isPublished: true, isPYQ: true } });
      activated++;
      console.log('Activated valid Mathematics PYQ:', q._id, q.questionText.substring(0, 50));
    }
  }
  
  console.log('Successfully activated valid Mathematics PYQs:', activated);
  const finalCount = await Question.countDocuments({ examCode: 'JEE_ADVANCED', subject: 'Mathematics', questionType: 'PYQ', isActive: true, isPublished: true });
  console.log('Final active & published Mathematics PYQ count in DB:', finalCount);
  
  process.exit(0);
}
run();
