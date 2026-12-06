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

  for (let tIdx = 0; tIdx < testIds.length; tIdx++) {
    const tId = testIds[tIdx];
    const testDoc = await testsCol.findOne({ _id: new ObjectId(tId) });
    console.log('\n================ MOCK TEST ' + (tIdx+1) + ' (' + tId + '): ' + testDoc?.title + ' ================');
    if (!testDoc || !testDoc.questions) {
      console.log('No questions found');
      continue;
    }
    for (let qIdx = 0; qIdx < testDoc.questions.length; qIdx++) {
      const qId = testDoc.questions[qIdx];
      const q = await questionsCol.findOne({ _id: qId });
      console.log('  Q' + (qIdx+1) + ' (' + qId + '): [' + q?.subject + '] ' + q?.questionText);
      if (q?.options) {
        q.options.forEach(opt => console.log('     ' + opt.label + ') ' + opt.text));
      }
      console.log('     Correct: ' + q?.correctAnswer + ' | Explanation: ' + (q?.explanation ? q.explanation.substring(0, 60) : '') + '...');
    }
  }
  await client.close();
}
run();
