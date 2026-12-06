const mongoose = require('mongoose');
require('dotenv').config();

async function fixMockTest1() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/NEETVault');
    
    const MockTest = mongoose.model('MockTest', new mongoose.Schema({}, { strict: false }), 'mocktests');
    const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }), 'questions');

    const mockTest = await MockTest.findOne({ title: /Mock Test 1/i });
    if (!mockTest) {
      console.log('Mock Test 1 not found');
      return;
    }

    const currentQuestionIds = mockTest.questions;
    const questions = await Question.find({ _id: { $in: currentQuestionIds } });
    
    // Identify unique questions
    const uniqueQuestionsMap = new Map();
    const seenContent = new Set();
    
    questions.forEach(q => {
      const content = q.questionText.trim().toLowerCase().replace(/<[^>]*>/g, '');
      if (!seenContent.has(content)) {
        uniqueQuestionsMap.set(q._id.toString(), q);
        seenContent.add(content);
      }
    });

    console.log(`Found ${uniqueQuestionsMap.size} unique questions out of ${currentQuestionIds.length}`);

    // Need 15 total
    const needed = 15 - uniqueQuestionsMap.size;
    if (needed > 0) {
      const allQuestions = await Question.find({ 
        exam: mockTest.exam, 
        isActive: true,
        _id: { $nin: Array.from(uniqueQuestionsMap.keys()).map(id => new mongoose.Types.ObjectId(id)) }
      });
      
      for (const q of allQuestions) {
        if (needed <= 0) break;
        const content = q.questionText.trim().toLowerCase().replace(/<[^>]*>/g, '');
        if (!seenContent.has(content)) {
          uniqueQuestionsMap.set(q._id.toString(), q);
          seenContent.add(content);
          needed--;
        }
      }
    }

    const newQuestionIds = Array.from(uniqueQuestionsMap.keys()).map(id => new mongoose.Types.ObjectId(id));
    
    if (newQuestionIds.length === 15) {
      mockTest.questions = newQuestionIds;
      await mockTest.save();
      console.log('Mock Test 1 updated with 15 unique questions');
    } else {
      console.log(`Could not find enough unique questions. Found: ${newQuestionIds.length}`);
    }
    
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

fixMockTest1();
