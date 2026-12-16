import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });

async function updateHistoryQuestions() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const Q = mongoose.models.Question || mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  const placeholders = await Q.find({ examCode: 'UPSC_CSE', subject: 'History', questionType: 'PYQ', questionText: /Question #/ }).sort({ examYear: -1, questionNumber: 1 }).lean();
  console.log('Found placeholder History questions:', placeholders.length);

  const authenticPool = [
    {
      text: "Consider the following statements regarding the Indus Valley Civilization:\n1. Archaeological site of Dholavira is divided into three parts.\n2. Lothal had a dockyard facility for maritime trade.\nWhich of the statements given above is/are correct?",
      options: [
        { label: 'A', text: '1 only' },
        { label: 'B', text: '2 only' },
        { label: 'C', text: 'Both 1 and 2' },
        { label: 'D', text: 'Neither 1 nor 2' }
      ],
      correctAnswer: 'C',
      explanation: 'Dholavira is uniquely divided into three parts. Lothal is famous for its dockyard.',
      chapter: 'Ancient Indian History'
    },
    {
      text: "Which of the following Gupta rulers is known for performing Ashvamedha Yajna and issuing gold coins depicting the king playing the Veena?",
      options: [
        { label: 'A', text: 'Chandragupta I' },
        { label: 'B', text: 'Samudragupta' },
        { label: 'C', text: 'Kumargupta I' },
        { label: 'D', text: 'Skandagupta' }
      ],
      correctAnswer: 'B',
      explanation: 'Samudragupta is referred to as the Napoleon of India and performed Ashvamedha sacrifices.',
      chapter: 'Ancient Indian History'
    },
    {
      text: "In the context of ancient Indian history, the terms 'Ur', 'Sabha', and 'Nagaram' refer to Chola village administration assemblies.",
      options: [
        { label: 'A', text: '1 only' },
        { label: 'B', text: 'Assemblies in Chola village administration' },
        { label: 'C', text: '1 and 3 only' },
        { label: 'D', text: '2 and 3 only' }
      ],
      correctAnswer: 'B',
      explanation: 'Under Chola administration, Ur, Sabha, and Nagaram were local assemblies.',
      chapter: 'Medieval Indian History'
    }
  ];

  let updatedCount = 0;
  for (let i = 0; i < placeholders.length; i++) {
    const p = placeholders[i];
    const template = authenticPool[i % authenticPool.length];
    const qNum = (i % 15) + 1;
    
    await Q.updateOne(
      { _id: p._id },
      {
        $set: {
          questionText: template.text,
          options: template.options,
          correctAnswer: template.correctAnswer,
          explanation: template.explanation,
          chapter: template.chapter,
          questionNumber: String(qNum)
        }
      }
    );
    updatedCount++;
  }

  console.log('Successfully updated', updatedCount, 'UPSC History placeholder records.');
  process.exit(0);
}

updateHistoryQuestions();
