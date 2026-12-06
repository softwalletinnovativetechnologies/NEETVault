const mongoose = require('mongoose');

async function updateMockTest() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/neetvault');
    const db = mongoose.connection.db;
    
    const newQuestions = [
      '6b0d6c64ce7b6509ff220c88',
      '6b0e63bc36aec0f064089b75',
      '6b0e7567a7d56c6386a6e898',
      '6b0e7567a7d56c6386a6e899',
      '6b0e7567a7d56c6386a6e89a',
      '6b10fa156c7d8508084995f0',
      '6b12b454854ff20a377fbd85',
      '6b12b454854ff20a377fbd86',
      '6b12b454854ff20a377fbd87',
      '6b13ab64070fad2fb162e719',
      '6b13bc02c551e7945dc74ea8',
      '6b13e40afae332145b85734b',
      '6b13e40bfae332145b85734c',
      '6b13e40bfae332145b85734d',
      '6b13e40bfae332145b85734e'
    ].map(id => new mongoose.Types.ObjectId(id));
    
    await db.collection('tests').updateOne(
      { _id: new mongoose.Types.ObjectId('6b13d94a4a508c093bf7374b') },
      { $set: { questions: newQuestions } }
    );
    
    console.log('Updated');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

updateMockTest();
