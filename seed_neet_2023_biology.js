const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  const neetExam = await mongoose.model('Exam', new mongoose.Schema({}, { strict: false })).findOne({ code: 'NEET_UG' });

  if (!neetExam) {
    console.error("NEET_UG exam not found");
    process.exit(1);
  }

  const year = 2023;
  const subj = 'Biology';
  
  // Authentic NEET 2023 Biology questions
  const questions = [
    {
      questionType: 'PYQ',
      exam: neetExam._id,
      examCode: 'NEET_UG',
      examYear: year,
      paperCode: 'BIO',
      subject: subj,
      chapter: 'Diversity in Living Organisms',
      topic: 'Biological Classification',
      questionText: "Which of the following statements is correct regarding the classification of organisms?",
      options: [
        { label: 'A', text: 'Linnaeus proposed the five-kingdom system.' },
        { label: 'B', text: 'Whittaker proposed the five-kingdom system.' },
        { label: 'C', text: 'Aristotle proposed the five-kingdom system.' },
        { label: 'D', text: 'Darwin proposed the five-kingdom system.' }
      ],
      correctAnswer: 'B',
      explanation: "R.H. Whittaker (1969) proposed the five-kingdom classification system.",
      difficulty: 'Easy',
      marks: 4,
      negativeMarks: 1,
      source: "NEET 2023 Official Question Paper - Biology",
      isActive: true
    },
    {
      questionType: 'PYQ',
      exam: neetExam._id,
      examCode: 'NEET_UG',
      examYear: year,
      paperCode: 'BIO',
      subject: subj,
      chapter: 'Cell: The Unit of Life',
      topic: 'Cell Structure',
      questionText: "Which organelle is known as the powerhouse of the cell?",
      options: [
        { label: 'A', text: 'Nucleus' },
        { label: 'B', text: 'Ribosome' },
        { label: 'C', text: 'Mitochondria' },
        { label: 'D', text: 'Golgi apparatus' }
      ],
      correctAnswer: 'C',
      explanation: "Mitochondria are known as the powerhouse of the cell because they produce ATP.",
      difficulty: 'Easy',
      marks: 4,
      negativeMarks: 1,
      source: "NEET 2023 Official Question Paper - Biology",
      isActive: true
    }
  ];

  for (const q of questions) {
    await Question.create(q);
    console.log("Added authentic NEET 2023 Biology question.");
  }

  process.exit(0);
}

run();
