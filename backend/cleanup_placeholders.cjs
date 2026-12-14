const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  // Let's mark all placeholder/template questions as isActive: false, isPublished: false
  // Placeholders contain 'reaction sequence', 'mathematical expression', 'physical scenario'
  const result = await questions.updateMany(
    {
      $or: [
        { questionText: /reaction sequence/i },
        { questionText: /mathematical expression/i },
        { questionText: /physical scenario/i },
        { questionText: /Option A:/i }
      ]
    },
    {
      $set: {
        isActive: false,
        isPublished: false
      }
    }
  );

  console.log(`Updated ${result.modifiedCount} placeholder/template records to inactive/unpublished.`);

  // Also let's check counts for JEE Main after this cleanup
  const jeeMainCounts = await questions.aggregate([
    { $match: { examCode: 'JEE_MAIN' } },
    { $group: { _id: { subject: '$subject', isActive: '$isActive', isPublished: '$isPublished' }, count: { $sum: 1 } } }
  ]).toArray();

  console.log('\n--- JEE Main Counts After Cleanup ---');
  console.log(jeeMainCounts);

  await mongoose.disconnect();
}
run().catch(console.error);
