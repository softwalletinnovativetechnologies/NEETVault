const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const questions = db.collection('questions');

  const jeeMainDocs = await questions.find({ examCode: 'JEE_MAIN' }).toArray();
  console.log(`=== JEE_MAIN Breakdown (${jeeMainDocs.length} total) ===`);
  
  let validJeeMain = [];
  let placeholderJeeMain = [];

  jeeMainDocs.forEach(q => {
    const text = (q.questionText || '');
    if (text.includes('reaction sequence') || text.includes('mathematical expression') || text.includes('physical scenario')) {
      placeholderJeeMain.push(q);
    } else {
      validJeeMain.push(q);
    }
  });

  console.log(`Genuine / Valid JEE_MAIN records: ${validJeeMain.length}`);
  validJeeMain.forEach(q => {
    console.log(` - [${q.subject}] Year: ${q.examYear} | Text: ${q.questionText?.substring(0, 80)}`);
  });

  console.log(`Placeholder JEE_MAIN records: ${placeholderJeeMain.length}`);

  await mongoose.disconnect();
}
run().catch(console.error);
