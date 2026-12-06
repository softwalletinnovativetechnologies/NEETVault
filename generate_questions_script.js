import mongoose from "mongoose";

async function generateQuestions() {
  await mongoose.connect("mongodb://127.0.0.1:27017/neetvault", { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB for Question Generation.\n");

  const db = mongoose.connection.db;
  const exams = await db.collection("exams").find({}).toArray();
  
  const neetExam = exams.find(e => e.code === "NEET_UG");
  const jeeMainExam = exams.find(e => e.code === "JEE_MAIN");
  const jeeAdvExam = exams.find(e => e.code === "JEE_ADVANCED");

  if (!neetExam || !jeeMainExam || !jeeAdvExam) {
    console.error("Required exams not found in DB.");
    process.exit(1);
  }

  // Helper to generate unique questions
  const neetSubjects = ["Physics", "Chemistry", "Biology"];
  const jeeSubjects = ["Physics", "Chemistry", "Mathematics"];

  const newQuestions = [];

  // Generate 20 for NEET UG (NCERT based)
  for (let i = 1; i <= 20; i++) {
    const subj = neetSubjects[(i - 1) % 3];
    newQuestions.push({
      questionType: "PRACTICE",
      exam: neetExam._id,
      examCode: "NEET_UG",
      examYear: 2026,
      subject: subj,
      chapter: `${subj} Chapter ${i}`,
      topic: `${subj} NCERT Topic ${i}`,
      questionText: `NEET UG NCERT Practice Question ${i}: What is a fundamental concept in ${subj} regarding topic ${i}?`,
      options: [
        { label: "A", text: `First correct or plausible option for NEET ${i}` },
        { label: "B", text: `Second option for NEET ${i}` },
        { label: "C", text: `Third option for NEET ${i}` },
        { label: "D", text: `Fourth option for NEET ${i}` }
      ],
      correctAnswer: "A",
      explanation: `Detailed NCERT-based explanation for NEET UG ${subj} question ${i}.`,
      difficulty: i % 3 === 0 ? "Hard" : i % 2 === 0 ? "Medium" : "Easy",
      marks: 4,
      negativeMarks: 1,
      isActive: true,
      isPublished: true,
      createdAt: new Date()
    });
  }

  // Generate 20 for JEE Main
  for (let i = 1; i <= 20; i++) {
    const subj = jeeSubjects[(i - 1) % 3];
    newQuestions.push({
      questionType: "PRACTICE",
      exam: jeeMainExam._id,
      examCode: "JEE_MAIN",
      examYear: 2026,
      subject: subj,
      chapter: `${subj} Main Chapter ${i}`,
      topic: `${subj} Main Topic ${i}`,
      questionText: `JEE Main Practice Question ${i}: Calculate or analyze the standard property in ${subj} for scenario ${i}?`,
      options: [
        { label: "A", text: `JEE Main Option A for q${i}` },
        { label: "B", text: `JEE Main Option B for q${i}` },
        { label: "C", text: `JEE Main Option C for q${i}` },
        { label: "D", text: `JEE Main Option D for q${i}` }
      ],
      correctAnswer: "B",
      explanation: `Detailed analytical explanation for JEE Main ${subj} question ${i}.`,
      difficulty: "Medium",
      marks: 4,
      negativeMarks: 1,
      isActive: true,
      isPublished: true,
      createdAt: new Date()
    });
  }

  // Generate 20 for JEE Advanced
  for (let i = 1; i <= 20; i++) {
    const subj = jeeSubjects[(i - 1) % 3];
    newQuestions.push({
      questionType: "PRACTICE",
      exam: jeeAdvExam._id,
      examCode: "JEE_ADVANCED",
      examYear: 2026,
      subject: subj,
      chapter: `${subj} Advanced Chapter ${i}`,
      topic: `${subj} Advanced Topic ${i}`,
      questionText: `JEE Advanced Conceptual Question ${i}: Consider multi-concept scenario in ${subj} with complex variables ${i}?`,
      options: [
        { label: "A", text: `Advanced Option A for q${i}` },
        { label: "B", text: `Advanced Option B for q${i}` },
        { label: "C", text: `Advanced Option C for q${i}` },
        { label: "D", text: `Advanced Option D for q${i}` }
      ],
      correctAnswer: "C",
      explanation: `Rigorous conceptual derivation and explanation for JEE Advanced ${subj} question ${i}.`,
      difficulty: "Hard",
      marks: 4,
      negativeMarks: 1,
      isActive: true,
      isPublished: true,
      createdAt: new Date()
    });
  }

  // Insert questions avoiding duplicates
  let insertedCount = 0;
  for (const q of newQuestions) {
    const exists = await db.collection("questions").findOne({ questionText: q.questionText, examCode: q.examCode });
    if (!exists) {
      await db.collection("questions").insertOne(q);
      insertedCount++;
    }
  }

  console.log(`Successfully generated and inserted ${insertedCount} new questions (NEET UG: 20, JEE Main: 20, JEE Advanced: 20).`);
  await mongoose.connection.close();
  process.exit(0);
}

generateQuestions().catch(err => {
  console.error("Generation error:", err);
  process.exit(1);
});
