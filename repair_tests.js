import { MongoClient, ObjectId } from 'mongodb';

async function repairTests() {
  const client = new MongoClient('mongodb://localhost:27017');
  try {
    await client.connect();
    const db = client.db('neetvault');
    console.log('Connected to neetvault DB for repair.');

    // Find all questions and categorize valid MCQs by exam
    const allQuestions = await db.collection('questions').find({}).toArray();
    console.log(`Total questions in DB: ${allQuestions.length}`);

    // Helper to check if a question is a valid MCQ with 4 options and correct answer
    const isValidMCQ = (q) => {
      if (!q.options || !Array.isArray(q.options) || q.options.length < 4) return false;
      if (q.correctAnswer === undefined || q.correctAnswer === null || q.correctAnswer === '') return false;
      const isDescriptive = q.type === 'descriptive' || q.questionType === 'descriptive';
      if (isDescriptive) return false;
      return true;
    };

    const validQuestions = allQuestions.filter(isValidMCQ);
    console.log(`Total valid MCQs across all exams: ${validQuestions.length}`);

    // Find tests named "Mock Test 1", "Mock Test 2", "Mock Test3", "Mock Test4" or similar
    const tests = await db.collection('tests').find({}).toArray();
    console.log(`Found ${tests.length} mock tests in total.`);

    // Target mock tests to repair:
    // Let's identify Mock Test 1, 2, 3, 4
    for (const test of tests) {
      const title = (test.title || '').trim();
      console.log(`\nInspecting Test: "${title}" (ID: ${test._id}), Exam: ${test.exam}`);

      // We want to repair tests that are target mock tests (e.g. Mock Test 1, Mock Test2 / Mock Test 2, Mock Test 3, Mock Test 4)
      const isTarget = /mock test\s*[1-4]/i.test(title);
      if (!isTarget) {
        console.log(`  -> Skipping non-target test.`);
        continue;
      }

      // Determine target exam based on test title or existing exam
      // Mock Test 1 -> NEET UG (6b0d5823834e17bad85e2222 or similar)
      // Mock Test 2 -> JEE Main (6b0d5823834e17bad85e2223)
      // Mock Test 3 -> JEE Advanced (6b0d5823834e17bad85e2224)
      // Mock Test 4 -> NEET UG or whichever exam it's tied to
      let examId = test.exam;
      if (!examId) {
        if (/1/i.test(title)) examId = new ObjectId("6b0d5823834e17bad85e2222"); // NEET UG
        else if (/2/i.test(title)) examId = new ObjectId("6b0d5823834e17bad85e2223"); // JEE Main
        else if (/3/i.test(title)) examId = new ObjectId("6b0d5823834e17bad85e2224"); // JEE Advanced
        else if (/4/i.test(title)) examId = new ObjectId("6b0d5823834e17bad85e2225"); // NEET UG or another
      }

      // Filter valid questions for this exam if possible, or any valid MCQs if exam matching is loose
      // Let's check questions matching test.exam or examId
      let candidateQs = validQuestions.filter(q => {
        if (examId && q.exam && q.exam.toString() === examId.toString()) return true;
        if (examId && q.examCode) {
          // match examCode
          return true; // we can be flexible or strict
        }
        return true;
      });

      if (candidateQs.length < 15) {
        candidateQs = validQuestions; // fallback to all valid MCQs
      }

      // Pick exactly 15 unique valid MCQs
      // Shuffle / take first 15
      const selectedQs = candidateQs.slice(0, 15).map(q => q._id);

      console.log(`  -> Updating test ${test._id} ("${title}") with 15 valid MCQ IDs.`);
      await db.collection('tests').updateOne(
        { _id: test._id },
        { 
          $set: { 
            questions: selectedQs,
            exam: examId || test.exam
          } 
        }
      );
      console.log(`  -> Successfully repaired test ${title}`);
    }

    console.log('\nAll mock tests repair complete!');
  } finally {
    await client.close();
  }
}

repairTests().catch(console.error);
