const { MongoClient } = require('mongodb');

async function run() {
  const client = new MongoClient('mongodb://localhost:27017');
  try {
    await client.connect();
    const db = client.db('neetvault');
    
    // Check UPSC Syllabus
    const syllabusCount = await db.collection('upscsyllabuses').countDocuments();
    console.log('UPSC Syllabus count:', syllabusCount);
    
    // Check Optional Subjects
    const optionalCount = await db.collection('upscoptionals').countDocuments();
    console.log('UPSC Optional count:', optionalCount);
    
    // Check Questions for UPSC
    const upscQuestions = await db.collection('questions').find({ exam: /UPSC/i }).count();
    console.log('UPSC Questions count:', upscQuestions);

  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}
run();
