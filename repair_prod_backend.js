import { MongoClient, ObjectId } from 'mongodb';

const uri = "mongodb://127.0.0.1:27017";
const dbName = "production_backend";

async function repairProdBackend() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(dbName);
    
    const mockTests = await db.collection('mocktests').find({}).toArray();
    console.log(`Found ${mockTests.length} mock tests in ${dbName}`);

    // Get all valid questions with >= 4 options and correct answer
    const allQuestions = await db.collection('questions').find({
      isActive: true,
      options: { $exists: true, $type: "array" },
      correctAnswer: { $exists: true, $ne: null, $ne: "" }
    }).toArray();

    const validQuestions = allQuestions.filter(q => {
      if (!q.options || q.options.length < 4) return false;
      const textLower = (q.questionText || "").trim().toLowerCase();
      if (textLower === "ssss" || textLower === "asasas" || textLower === "ssdss" || /^q\d+$/i.test(textLower)) return false;
      if (q.type === 'descriptive' || q.type === 'subjective' || q.isDescriptive) return false;
      return true;
    });

    console.log(`Total valid questions available for assignment: ${validQuestions.length}`);

    let assignedIds = new Set();

    for (let i = 0; i < mockTests.length; i++) {
      const test = mockTests[i];
      // Pick 15 unassigned valid questions
      const availableUnassigned = validQuestions.filter(q => !assignedIds.has(q._id.toString()));
      if (availableUnassigned.length < 15) {
        console.log(`Warning: Not enough unassigned questions for test ${test.title}. Resetting assigned set.`);
        assignedIds.clear();
      }
      const pool = validQuestions.filter(q => !assignedIds.has(q._id.toString()));
      const selected = pool.slice(0, 15);
      const selectedIds = selected.map(q => q._id);
      selectedIds.forEach(id => assignedIds.add(id.toString()));

      await db.collection('mocktests').updateOne(
        { _id: test._id },
        { $set: { questions: selectedIds } }
      );
      console.log(`Updated mock test "${test.title}" (${test._id}) with exactly ${selectedIds.length} valid MCQs.`);
    }

    console.log("All mock tests in production_backend repaired successfully!");
  } finally {
    await client.close();
  }
}

repairProdBackend().catch(console.error);
