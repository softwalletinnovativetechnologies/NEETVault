const { MongoClient, ObjectId } = require('mongodb');

async function run() {
  const client = new MongoClient('mongodb://localhost:27017');
  await client.connect();
  const db = client.db('neetvault');
  const testsCol = db.collection('tests');
  const questionsCol = db.collection('questions');

  const testIds = [
    '6b13d94a4a508c093bf7374b',
    '6b13e50acb95c4e676cc2739',
    '6b13e52dcb95c4e676cc2745',
    '6b13e56fcb95c4e676cc2776'
  ];

  let totalQuestions = 0;
  const allIds = new Set();
  const allTexts = new Set();
  let placeholderCount = 0;
  let duplicateTextCount = 0;
  let duplicateIdCount = 0;

  for (let t = 0; t < testIds.length; t++) {
    const tId = testIds[t];
    const testDoc = await testsCol.findOne({ _id: new ObjectId(tId) });
    console.log('\n================ MOCK TEST ' + (t+1) + ' (' + tId + '): ' + testDoc?.title + ' ================');
    if (!testDoc || !testDoc.questions) {
      console.log('No questions found!');
      continue;
    }
    console.log('Question Count: ' + testDoc.questions.length);
    for (let i = 0; i < testDoc.questions.length; i++) {
      const qId = testDoc.questions[i];
      totalQuestions++;
      if (allIds.has(qId.toString())) {
        duplicateIdCount++;
        console.log('DUPLICATE ID: ' + qId);
      }
      allIds.add(qId.toString());

      const q = await questionsCol.findOne({ _id: qId });
      if (!q) {
        console.log('QUESTION NOT FOUND IN DB: ' + qId);
        continue;
      }

      const text = q.questionText || '';
      if (text.includes('NEET High-Yield') || text.includes('NEET Unique') || text.includes('Primary fundamental concept')) {
        placeholderCount++;
        console.log('PLACEHOLDER FOUND: ' + text);
      }

      if (allTexts.has(text)) {
        duplicateTextCount++;
        console.log('DUPLICATE TEXT: ' + text);
      }
      allTexts.add(text);

      console.log('  [' + (i+1) + '] (' + q.subject + ') ' + text.substring(0, 70) + '... (Correct: ' + q.correctAnswer + ')');
    }
  }

  console.log('\n================ FINAL VERIFICATION REPORT ================');
  console.log('Total Questions Checked: ' + totalQuestions);
  console.log('Unique Question IDs: ' + allIds.size);
  console.log('Unique Question Texts: ' + allTexts.size);
  console.log('Duplicate IDs: ' + duplicateIdCount);
  console.log('Duplicate Texts: ' + duplicateTextCount);
  console.log('Placeholder Questions Found: ' + placeholderCount);

  await client.close();
}
run();
