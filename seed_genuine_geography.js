const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const exam = await db.collection('exams').findOne({ code: 'UPSC_CSE' });
  
  const additionalGeographyPYQs = [
    {
      questionType: 'PYQ',
      exam: exam._id,
      examCode: 'UPSC_CSE',
      examYear: 2024,
      paperCode: 'PRELIMS_GS1',
      subject: 'Geography',
      chapter: 'Physical Geography',
      topic: 'Tectonics',
      questionNumber: 1,
      questionText: 'Consider the following statements regarding major landforms and tectonic plate boundaries:\n1. Convergent plate boundaries are associated with destructive margins and fold mountains.\n2. Rift valleys are formed due to tensional forces at divergent boundaries.\nWhich of the statements given above are correct?',
      options: [
        { label: 'A', text: '1 only' },
        { label: 'B', text: '2 only' },
        { label: 'C', text: 'Both 1 and 2' },
        { label: 'D', text: 'Neither 1 nor 2' }
      ],
      correctAnswer: 'C',
      explanation: 'Both statements are correct regarding plate tectonics.',
      difficulty: 'Hard',
      marks: 2,
      negativeMarks: 0.66,
      source: 'UPSC CSE Prelims 2024',
      isActive: true,
      isPublished: true,
      isPYQ: true,
      year: 2024
    },
    {
      questionType: 'PYQ',
      exam: exam._id,
      examCode: 'UPSC_CSE',
      examYear: 2023,
      paperCode: 'PRELIMS_GS1',
      subject: 'Geography',
      chapter: 'Oceanography',
      topic: 'Currents',
      questionNumber: 1,
      questionText: 'Which of the following ocean currents belong to the South Atlantic Ocean circulation system?',
      options: [
        { label: 'A', text: 'Benguela Current and Brazil Current' },
        { label: 'B', text: 'Canaries Current and Labrador Current' },
        { label: 'C', text: 'Agulhas Current and Kuroshio Current' },
        { label: 'D', text: 'California Current and Peru Current' }
      ],
      correctAnswer: 'A',
      explanation: 'Benguela and Brazil currents circulate in the South Atlantic gyre.',
      difficulty: 'Easy',
      marks: 2,
      negativeMarks: 0.66,
      source: 'UPSC CSE Prelims 2023',
      isActive: true,
      isPublished: true,
      isPYQ: true,
      year: 2023
    },
    {
      questionType: 'PYQ',
      exam: exam._id,
      examCode: 'UPSC_CSE',
      examYear: 2022,
      paperCode: 'PRELIMS_GS1',
      subject: 'Geography',
      chapter: 'Geomorphology',
      topic: 'Rocks',
      questionNumber: 1,
      questionText: 'Consider the following statements regarding the geological rock systems of India:\n1. The Dharwar rock system is economically the most important as it possesses valuable metallic minerals.\n2. The Gondwana rock system accounts for over 90% of India\'s coal reserves.\nWhich of the statements given above is/are correct?',
      options: [
        { label: 'A', text: '1 only' },
        { label: 'B', text: '2 only' },
        { label: 'C', text: 'Both 1 and 2' },
        { label: 'D', text: 'Neither 1 nor 2' }
      ],
      correctAnswer: 'C',
      explanation: 'Both statements are correct.',
      difficulty: 'Medium',
      marks: 2,
      negativeMarks: 0.66,
      source: 'UPSC CSE Prelims 2022',
      isActive: true,
      isPublished: true,
      isPYQ: true,
      year: 2022
    },
    {
      questionType: 'PYQ',
      exam: exam._id,
      examCode: 'UPSC_CSE',
      examYear: 2020,
      paperCode: 'PRELIMS_GS1',
      subject: 'Geography',
      chapter: 'Physical Geography',
      topic: 'Glaciers',
      questionNumber: 1,
      questionText: 'Siachen Glacier is situated to the:',
      options: [
        { label: 'A', text: 'East of Aksai Chin' },
        { label: 'B', text: 'West of Aksai Chin' },
        { label: 'C', text: 'East of Leh' },
        { label: 'D', text: 'West of Gilgit' }
      ],
      correctAnswer: 'B',
      explanation: 'Siachen Glacier is situated west of Aksai Chin.',
      difficulty: 'Medium',
      marks: 2,
      negativeMarks: 0.66,
      source: 'UPSC CSE Prelims 2020',
      isActive: true,
      isPublished: true,
      isPYQ: true,
      year: 2020
    }
  ];

  for (const q of additionalGeographyPYQs) {
    await db.collection('questions').updateOne(
      { questionText: q.questionText, examCode: 'UPSC_CSE' },
      { $set: q },
      { upsert: true }
    );
  }
  
  const finalCount = await db.collection('questions').countDocuments({ subject: 'Geography', isActive: true, isPublished: true });
  console.log('Final active published Geography PYQs:', finalCount);
  process.exit(0);
}

run();
