const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionType: String,
  subject: String,
  questionText: String,
  source: String
}, { collection: 'questions' });

const Question = mongoose.model('Question', questionSchema);

async function deleteFakeBiologyQuestions() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
    
    console.log("Connected to MongoDB");

    // Identify fake questions: subject is Biology AND source is undefined or null
    const result = await Question.deleteMany({ 
      subject: 'Biology', 
      $or: [
        { source: { $exists: false } },
        { source: null },
        { source: 'undefined' }
      ]
    });
    
    console.log("Deleted", result.deletedCount, "fake Biology questions.");

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error:", error);
  }
}

deleteFakeBiologyQuestions();
