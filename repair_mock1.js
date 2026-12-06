import mongoose from 'mongoose';

async function repair() {
  await mongoose.connect('mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;

  const test = await db.collection('tests').findOne({ title: 'Mock Test 1' });
  if (!test) {
    console.log('Mock Test 1 not found');
    process.exit(0);
  }

  console.log('Found Mock Test 1:', test._id);

  // Let's find valid physics/biology MCQ questions from questions collection to replace Q13 (6b12b3e41ff1444927f18ed6) and Q14 (6b12b3e41ff1444927f18ed7) and Q15 if needed
  // Let's query some good questions from questions collection that have valid text and options
  const candidateQuestions = await db.collection('questions').find({
    questionText: { $exists: true, $ne: "" },
    options: { $exists: true, $size: 4 }
  }).limit(20).toArray();

  const validCandidates = candidateQuestions.filter(q => {
    const text = q.questionText || q.text;
    if (!text || text.startsWith('Q8') || text.startsWith('Q9') || text.length < 10) return false;
    return true;
  });

  console.log('Found valid candidate questions:', validCandidates.length);
  if (validCandidates.length >= 2) {
    const newQ13 = validCandidates[0]._id;
    const newQ14 = validCandidates[1]._id;
    const newQ15 = validCandidates[2] ? validCandidates[2]._id : validCandidates[0]._id;

    const updatedQuestions = [...test.questions];
    updatedQuestions[12] = newQ13; // index 12 is Q13
    updatedQuestions[13] = newQ14; // index 13 is Q14
    updatedQuestions[14] = newQ15; // index 14 is Q15

    await db.collection('tests').updateOne(
      { _id: test._id },
      { $set: { questions: updatedQuestions } }
    );
    console.log('Successfully repaired Mock Test 1 questions list!');
  } else {
    console.log('Not enough valid candidate questions found.');
  }

  process.exit(0);
}

repair().catch(err => {
  console.error(err);
  process.exit(1);
});
