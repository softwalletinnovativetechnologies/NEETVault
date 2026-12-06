import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });
import mongoose from 'mongoose';

async function seed60UniqueQuestions() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;
  const exams = await db.collection('exams').find({}).toArray();
  const neet = exams.find(e => e.code === 'NEET_UG');

  if (!neet) {
    console.error('NEET_UG exam not found in DB');
    process.exit(1);
  }

  const topics = [
    'Kinematics', 'Laws of Motion', 'Work Energy and Power', 'Gravitation', 'Thermodynamics',
    'Atomic Structure', 'Chemical Bonding', 'Chemical Thermodynamics', 'Equilibrium', 'Coordination Compounds',
    'Cell Biology', 'Photosynthesis', 'Molecular Basis of Inheritance', 'Plant Kingdom', 'Human Physiology'
  ];

  const subjects = ['Physics', 'Chemistry', 'Biology'];

  let added = 0;
  for (let i = 1; i <= 60; i++) {
    const subj = subjects[(i - 1) % 3];
    const topic = topics[(i - 1) % topics.length];
    const qText = `NEET Unique Mock Question ${i}: What is the core principle or correct analysis regarding ${topic} in ${subj}?`;
    
    const existing = await db.collection('questions').findOne({ questionText: qText });
    if (!existing) {
      await db.collection('questions').insertOne({
        exam: neet._id,
        examCode: 'NEET_UG',
        subject: subj,
        chapter: `${subj} Chapter ${i}`,
        topic: topic,
        questionText: qText,
        options: [
          { label: 'A', text: `Option A for question ${i} (${subj})` },
          { label: 'B', text: `Option B for question ${i} (${subj})` },
          { label: 'C', text: `Option C for question ${i} (${subj})` },
          { label: 'D', text: `Option D for question ${i} (${subj})` }
        ],
        correctAnswer: 'A',
        explanation: `Detailed NEET-level NCERT explanation for question ${i} covering ${topic}.`,
        difficulty: i % 3 === 0 ? 'Hard' : i % 2 === 0 ? 'Medium' : 'Easy',
        marks: 4,
        negativeMarks: 1,
        isActive: true,
        isPublished: true,
        createdAt: new Date()
      });
      added++;
    }
  }
  console.log('Successfully seeded 60 unique NEET questions. Added:', added);
  await mongoose.disconnect();
}

seed60UniqueQuestions().catch(console.error);
