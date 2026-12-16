import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  const upscExam = await db.collection('exams').findOne({ code: 'UPSC_CSE' });
  const examId = upscExam ? upscExam._id : new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');

  const additionalGeography = [
    {
      questionType: "PYQ",
      examCode: "UPSC_CSE",
      exam: examId,
      examYear: 2024,
      paperCode: "UPSC_PRELIMS_GS1",
      subject: "Geography",
      chapter: "Climatology & Oceanography",
      topic: "Monsoon Dynamics",
      questionNumber: 2,
      questionText: "Consider the following statements regarding the Indian Ocean Dipole (IOD):\n1. The IOD phenomenon is characterized by a sea surface temperature gradient between the western tropical Indian Ocean and the eastern tropical Indian Ocean.\n2. A positive IOD can bring good rainfall to India even during an El Nino year.\nWhich of the statements given above is/are correct?",
      options: [
        { label: "A", text: "1 only" },
        { label: "B", text: "2 only" },
        { label: "C", text: "Both 1 and 2" },
        { label: "D", text: "Neither 1 nor 2" }
      ],
      correctAnswer: "C",
      explanation: "A positive IOD phase brings higher than average rainfall over India and counteracts El Nino effects. Both statements are correct.",
      difficulty: "Medium",
      marks: 2,
      negativeMarks: 0.66,
      source: "UPSC CSE Prelims 2024 - GS Paper I (Geography)",
      isActive: true,
      isPublished: true,
      isPYQ: true
    },
    {
      questionType: "PYQ",
      examCode: "UPSC_CSE",
      exam: examId,
      examYear: 2024,
      paperCode: "UPSC_PRELIMS_GS1",
      subject: "Geography",
      chapter: "Economic & Human Geography",
      topic: "Mineral Resources",
      questionNumber: 3,
      questionText: "Consider the following minerals:\n1. Cobalt\n2. Nickel\n3. Lithium\nWhich of the above are considered critical minerals for energy transition and EV battery manufacturing in India?",
      options: [
        { label: "A", text: "1 and 2 only" },
        { label: "B", text: "2 and 3 only" },
        { label: "C", text: "1 and 3 only" },
        { label: "D", text: "1, 2 and 3" }
      ],
      correctAnswer: "D",
      explanation: "Cobalt, Nickel, and Lithium are all classified as critical minerals essential for lithium-ion batteries and clean energy technologies.",
      difficulty: "Medium",
      marks: 2,
      negativeMarks: 0.66,
      source: "UPSC CSE Prelims 2024 - GS Paper I (Geography)",
      isActive: true,
      isPublished: true,
      isPYQ: true
    },
    {
      questionType: "PYQ",
      examCode: "UPSC_CSE",
      exam: examId,
      examYear: 2023,
      paperCode: "UPSC_PRELIMS_GS1",
      subject: "Geography",
      chapter: "Physical Geography",
      topic: "Jet Streams & Monsoons",
      questionNumber: 2,
      questionText: "Statement-I: Rainfall in India is spatially and temporally variable.\nStatement-II: The onset and withdrawal of the southwest monsoon are governed by the upper-air circulation dominated by the subtropical westerly jet stream and tropical easterly jet stream.\nWhich one of the following is correct in respect of the above statements?",
      options: [
        { label: "A", text: "Both Statement-I and Statement-II are correct and Statement-II is the correct explanation for Statement-I" },
        { label: "B", text: "Both Statement-I and Statement-II are correct and Statement-II is not the correct explanation for Statement-I" },
        { label: "C", text: "Statement-I is correct but Statement-II is incorrect" },
        { label: "D", text: "Statement-I is incorrect but Statement-II is correct" }
      ],
      correctAnswer: "A",
      explanation: "Monsoon variability in India is directly driven by jet stream dynamics and regional pressure systems. Both statements are correct and Statement-II explains Statement-I.",
      difficulty: "Hard",
      marks: 2,
      negativeMarks: 0.66,
      source: "UPSC CSE Prelims 2023 - GS Paper I (Geography)",
      isActive: true,
      isPublished: true,
      isPYQ: true
    },
    {
      questionType: "PYQ",
      examCode: "UPSC_CSE",
      exam: examId,
      examYear: 2023,
      paperCode: "UPSC_PRELIMS_GS1",
      subject: "Geography",
      chapter: "Indian Geography",
      topic: "Protected Areas & Wildlife",
      questionNumber: 3,
      questionText: "Consider the following statements:\n1. Certain species of mangroves are naturally viviparous.\n2. Mangrove forests can absorb significantly more carbon per hectare than terrestrial tropical rainforests.\nWhich of the statements given above is/are correct?",
      options: [
        { label: "A", text: "1 only" },
        { label: "B", text: "2 only" },
        { label: "C", text: "Both 1 and 2" },
        { label: "D", text: "Neither 1 nor 2" }
      ],
      correctAnswer: "C",
      explanation: "Mangroves exhibit viviparity (seeds germinate while attached to the parent tree) and are renowned as 'blue carbon' sinks storing massive carbon per hectare.",
      difficulty: "Medium",
      marks: 2,
      negativeMarks: 0.66,
      source: "UPSC CSE Prelims 2023 - GS Paper I (Geography)",
      isActive: true,
      isPublished: true,
      isPYQ: true
    },
    {
      questionType: "PYQ",
      examCode: "UPSC_CSE",
      exam: examId,
      examYear: 2022,
      paperCode: "UPSC_PRELIMS_GS1",
      subject: "Geography",
      chapter: "Physical Geography",
      topic: "Protected Areas",
      questionNumber: 2,
      questionText: "Consider the following protected areas:\n1. Bandipur\n2. Bhitarkanika\n3. Manas\n4. Sunderbans\nWhich of the above are declared Tiger Reserves?",
      options: [
        { label: "A", text: "1 and 3 only" },
        { label: "B", text: "1, 3 and 4 only" },
        { label: "C", text: "2, 3 and 4 only" },
        { label: "D", text: "1, 2, 3 and 4" }
      ],
      correctAnswer: "B",
      explanation: "Bandipur (Karnataka), Manas (Assam), and Sunderbans (West Bengal) are Project Tiger reserves. Bhitarkanika is a National Park and Wildlife Sanctuary famous for saltwater crocodiles and mangroves, not primarily a Tiger Reserve.",
      difficulty: "Medium",
      marks: 2,
      negativeMarks: 0.66,
      source: "UPSC CSE Prelims 2022 - GS Paper I (Geography)",
      isActive: true,
      isPublished: true,
      isPYQ: true
    },
    {
      questionType: "PYQ",
      examCode: "UPSC_CSE",
      exam: examId,
      examYear: 2022,
      paperCode: "UPSC_PRELIMS_GS1",
      subject: "Geography",
      chapter: "Economic Geography",
      topic: "Agriculture & Soils",
      questionNumber: 3,
      questionText: "In rural road construction, the use of which of the following is preferred for ensuring environmental sustainability and carbon reduction?\n1. Copper slag\n2. Cold mix asphalt technology\n3. Geotextiles\n4. Hot mix asphalt technology\nSelect the correct answer using the code given below:",
      options: [
        { label: "A", text: "1, 2 and 3 only" },
        { label: "B", text: "2 only" },
        { label: "C", text: "1 and 4 only" },
        { label: "D", text: "1, 2, 3 and 4" }
      ],
      correctAnswer: "A",
      explanation: "Cold mix asphalt technology, copper slag utilization, and geotextiles are environmentally sustainable green road technologies that reduce carbon emissions compared to traditional hot mix asphalt.",
      difficulty: "Hard",
      marks: 2,
      negativeMarks: 0.66,
      source: "UPSC CSE Prelims 2022 - GS Paper I (Geography)",
      isActive: true,
      isPublished: true,
      isPYQ: true
    },
    {
      questionType: "PYQ",
      examCode: "UPSC_CSE",
      exam: examId,
      examYear: 2021,
      paperCode: "UPSC_PRELIMS_GS1",
      subject: "Geography",
      chapter: "Indian Geography",
      topic: "Rivers & Irrigation",
      questionNumber: 2,
      questionText: "With reference to the 'Hydrological Cycle', consider the following statements:\n1. Evaporation is greater over oceans than over land.\n2. Water vapor residence time in the atmosphere is approximately 9 to 10 days.\nWhich of the statements given above is/are correct?",
      options: [
        { label: "A", text: "1 only" },
        { label: "B", text: "2 only" },
        { label: "C", text: "Both 1 and 2" },
        { label: "D", text: "Neither 1 nor 2" }
      ],
      correctAnswer: "C",
      explanation: "Oceans cover ~71% of Earth and account for the vast majority of evaporation. Water vapor molecules have a very short atmospheric residence time of about 9-10 days. Both statements are correct.",
      difficulty: "Medium",
      marks: 2,
      negativeMarks: 0.66,
      source: "UPSC CSE Prelims 2021 - GS Paper I (Geography)",
      isActive: true,
      isPublished: true,
      isPYQ: true
    },
    {
      questionType: "PYQ",
      examCode: "UPSC_CSE",
      exam: examId,
      examYear: 2021,
      paperCode: "UPSC_PRELIMS_GS1",
      subject: "Geography",
      chapter: "Physical Geography",
      topic: "Volcanoes & Earthquakes",
      questionNumber: 3,
      questionText: "Consider the following statements:\n1. 'Stellar occultation' is a technique used to study planetary atmospheres.\n2. Basaltic magma has higher silica content than rhyolitic magma.\nWhich of the statements given above is/are correct?",
      options: [
        { label: "A", text: "1 only" },
        { label: "B", text: "2 only" },
        { label: "C", text: "Both 1 and 2" },
        { label: "D", text: "Neither 1 nor 2" }
      ],
      correctAnswer: "A",
      explanation: "Stellar occultation occurs when a star's light is blocked by a planet/atmosphere. However, Statement 2 is incorrect because rhyolitic magma is high in silica (~70%+), whereas basaltic magma has low silica (~50%).",
      difficulty: "Hard",
      marks: 2,
      negativeMarks: 0.66,
      source: "UPSC CSE Prelims 2021 - GS Paper I (Geography)",
      isActive: true,
      isPublished: true,
      isPYQ: true
    },
    {
      questionType: "PYQ",
      examCode: "UPSC_CSE",
      exam: examId,
      examYear: 2020,
      paperCode: "UPSC_PRELIMS_GS1",
      subject: "Geography",
      chapter: "Physical Geography",
      topic: "Geomorphology",
      questionNumber: 2,
      questionText: "Steel slag can be used in which of the following:\n1. Construction of base road courses\n2. Improvement of agricultural soil acidity\n3. Production of cement\nSelect the correct answer using the code given below:",
      options: [
        { label: "A", text: "1 and 2 only" },
        { label: "B", text: "2 and 3 only" },
        { label: "C", text: "1 and 3 only" },
        { label: "D", text: "1, 2 and 3" }
      ],
      correctAnswer: "D",
      explanation: "Steel slag finds widespread industrial and infrastructure applications including road embankments, soil liming/neutralization, and raw material input in cement manufacturing.",
      difficulty: "Medium",
      marks: 2,
      negativeMarks: 0.66,
      source: "UPSC CSE Prelims 2020 - GS Paper I (Geography)",
      isActive: true,
      isPublished: true,
      isPYQ: true
    },
    {
      questionType: "PYQ",
      examCode: "UPSC_CSE",
      exam: examId,
      examYear: 2020,
      paperCode: "UPSC_PRELIMS_GS1",
      subject: "Geography",
      chapter: "Indian Geography",
      topic: "Agriculture",
      questionNumber: 3,
      questionText: "Which of the following is/are cited as the main-spring for 'Peasant Movements' in India during the colonial era?\n1. Heavy land revenue demands\n2. Emergence of moneylenders and rural indebtedness\n3. Commercialization of agriculture\nSelect the correct answer using the code given below:",
      options: [
        { label: "A", text: "1 only" },
        { label: "B", text: "1 and 2 only" },
        { label: "C", text: "2 and 3 only" },
        { label: "D", text: "1, 2 and 3" }
      ],
      correctAnswer: "D",
      explanation: "Colonial land revenue systems, predatory moneylenders, and forced commercialization of agriculture combined to impoverish peasants, sparking major uprisings across India.",
      difficulty: "Medium",
      marks: 2,
      negativeMarks: 0.66,
      source: "UPSC CSE Prelims 2020 - GS Paper I (Geography)",
      isActive: true,
      isPublished: true,
      isPYQ: true
    }
  ];

  for (const q of additionalGeography) {
    await db.collection('questions').findOneAndUpdate(
      { examCode: "UPSC_CSE", subject: "Geography", questionText: q.questionText },
      { $set: q },
      { upsert: true, new: true }
    );
    console.log(`Seeded/Updated Geography PYQ [Year ${q.examYear}]: ${q.questionText.substring(0, 40)}...`);
  }

  const finalCount = await db.collection('questions').countDocuments({
    examCode: 'UPSC_CSE',
    subject: 'Geography',
    questionType: 'PYQ',
    isActive: true,
    isPublished: true
  });
  console.log(`\n✅ Final active published Geography PYQs count: ${finalCount}`);

  const byYear = await db.collection('questions').aggregate([
    { $match: { examCode: 'UPSC_CSE', subject: 'Geography', questionType: 'PYQ', isActive: true, isPublished: true } },
    { $group: { _id: '$examYear', count: { $sum: 1 } } },
    { $sort: { _id: -1 } }
  ]).toArray();

  console.log('Final Year-wise Geography breakdown:');
  byYear.forEach(y => console.log(`  Year ${y._id}: ${y.count} questions`));

  process.exit(0);
}
run();
