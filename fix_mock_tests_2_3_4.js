import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });

async function seedAndAssign() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }), 'questions');
  const MockTest = mongoose.model('MockTest', new mongoose.Schema({}, { strict: false }), 'tests');

  const additionalQuestions = [
    {
      questionType: 'PRACTICE',
      examCode: 'NEET_UG',
      subject: 'Physics',
      chapter: 'Current Electricity',
      topic: 'Ohm s Law and Resistance',
      questionText: 'The resistance of a wire is R ohms. If it is stretched to double its original length, its new resistance will be:',
      options: [{ label: 'A', text: '2R' }, { label: 'B', text: '4R' }, { label: 'C', text: 'R/2' }, { label: 'D', text: 'R/4' }],
      correctAnswer: 'B',
      explanation: 'When a wire is stretched to n times its length without change in volume, resistance becomes n^2 R. Here n = 2, so new resistance is 2^2 R = 4R.',
      difficulty: 'Medium', marks: 4, negativeMarks: 1, isActive: true, isPublished: true, source: 'NCERT'
    },
    {
      questionType: 'PRACTICE',
      examCode: 'NEET_UG',
      subject: 'Physics',
      chapter: 'Ray Optics',
      topic: 'Refraction of Light',
      questionText: 'A ray of light passes from denser medium of refractive index n1 to rarer medium of refractive index n2. The angle of refraction for total internal reflection is:',
      options: [{ label: 'A', text: '0 degrees' }, { label: 'B', text: '45 degrees' }, { label: 'C', text: '90 degrees' }, { label: 'D', text: '180 degrees' }],
      correctAnswer: 'C',
      explanation: 'For total internal reflection, the angle of refraction in the rarer medium is 90 degrees when angle of incidence equals critical angle.',
      difficulty: 'Medium', marks: 4, negativeMarks: 1, isActive: true, isPublished: true, source: 'NCERT'
    }
  ];

  for (const qData of additionalQuestions) {
    const existing = await Question.findOne({ questionText: qData.questionText });
    if (!existing) {
      await Question.create(qData);
    }
  }

  const allNeetQs = await Question.find({
    examCode: 'NEET_UG',
    'options.3': { $exists: true },
    questionText: { $not: /What is a funda|JEE Main|JEE Advanced|ssdss|asasas|ssss/ }
  }).lean();

  console.log('Total valid NEET UG questions available:', allNeetQs.length);

  function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex != 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;
      [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
  }

  const testConfigs = [
    { id: '6b13e50acb95c4e676cc2739', title: 'Mock Test 2', duration: 20 },
    { id: '6b13e52dcb95c4e676cc2745', title: 'Mock Test 3', duration: 30 },
    { id: '6b13e56fcb95c4e676cc2776', title: 'Mock Test 4', duration: 40 }
  ];

  for (const cfg of testConfigs) {
    const shuffled = shuffle([...allNeetQs]);
    const selectedIds = shuffled.slice(0, 15).map(q => q._id);
    await MockTest.findByIdAndUpdate(cfg.id, {
      title: cfg.title,
      duration: cfg.duration,
      questions: selectedIds,
      isActive: true,
      isPublished: true
    });
    console.log(`Updated ${cfg.title} (${cfg.id}) with duration ${cfg.duration}m and ${selectedIds.length} questions.`);
  }

  console.log('Successfully completed fixing Mock Tests 2, 3, and 4!');
  process.exit(0);
}

seedAndAssign().catch(err => {
  console.error(err);
  process.exit(1);
});
