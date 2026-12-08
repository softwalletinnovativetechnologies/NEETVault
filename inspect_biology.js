const mongoose = require('mongoose');

// Use CommonJS require for the model if it's exported as default
// Since the file uses ES modules, we might need to handle it differently
// but let's try importing the model directly if possible or re-defining the schema
const questionSchema = new mongoose.Schema({
  questionType: String,
  subject: String,
  questionText: String,
  source: String
}, { collection: 'questions' });

const Question = mongoose.model('Question', questionSchema);

async function inspectBiologyQuestions() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
    
    console.log("Connected to MongoDB");

    const biologyQuestions = await Question.find({ subject: 'Biology' }).limit(10);
    
    console.log("Found", biologyQuestions.length, "Biology questions:");
    biologyQuestions.forEach(q => {
      console.log(`ID: ${q._id}, Text: ${q.questionText ? q.questionText.substring(0, 50) : 'N/A'}..., Source: ${q.source}`);
    });

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error:", error);
  }
}

inspectBiologyQuestions();
