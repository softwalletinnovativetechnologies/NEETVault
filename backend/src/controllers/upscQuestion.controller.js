import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import Question from "../models/Question.model.js";

export const addUPSCQuestion = asyncHandler(async (req, res) => {
  const {
    questionType,
    exam,
    examYear,
    paperCode,
    questionNumber,
    subject,
    chapter,
    topic,
    questionText,
    options,
    correctAnswer,
    explanation,
    difficulty,
    marks,
    negativeMarks,
    questionImage,
    optionImages,
    source,
    sourceType,
    sourcePdf,
    sourcePage,
  } = req.body;

  const newQuestion = await Question.create({
    questionType,
    exam,
    examCode: "UPSC_CSE",
    examYear,
    paperCode,
    questionNumber,
    subject,
    chapter,
    topic,
    questionText,
    options,
    correctAnswer,
    explanation,
    difficulty,
    marks,
    negativeMarks,
    questionImage,
    optionImages,
    source,
    sourceType,
    sourcePdf,
    sourcePage,
    createdBy: req.user?._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, "UPSC Question added successfully", newQuestion));
});

export const getUPSCQuestions = asyncHandler(async (req, res) => {
  const { paperCode, subject, chapter, year, search } = req.query;
  const filter = { examCode: "UPSC_CSE", isActive: true };

  if (paperCode && paperCode !== "ALL") {
    if (paperCode === "ANSWER_WRITING") {
      filter.paperCode = { $in: ["MAINS_GS1", "MAINS_GS2", "MAINS_GS3", "MAINS_GS4", "MAINS_ESSAY"] };
    } else {
      filter.paperCode = paperCode;
    }
  }
  if (subject && subject !== "ALL") {
    filter.subject = subject;
  }
  if (chapter && chapter !== "ALL") {
    filter.chapter = chapter;
  }
  if (year && year !== "ALL") {
    filter.examYear = parseInt(year);
  }
  if (search) {
    filter.$or = [
      { questionText: { $regex: search, $options: "i" } },
      { topic: { $regex: search, $options: "i" } },
      { subject: { $regex: search, $options: "i" } }
    ];
  }

  // Auto seed default UPSC Mains PYQs if none exist
  const count = await Question.countDocuments(filter);
  if (count === 0 && (!paperCode || paperCode === "ANSWER_WRITING" || paperCode.includes("MAINS"))) {
    const sampleMainsQuestions = [
      {
        questionType: "PYQ",
        examCode: "UPSC_CSE",
        examYear: 2024,
        paperCode: "MAINS_GS1",
        subject: "General Studies Paper I",
        chapter: "Indian Heritage and Culture",
        topic: "Architecture & Sculptures",
        questionText: "Evaluate the nature of the megalithic culture in peninsular India and discuss its significance in understanding the socio-economic life of ancient communities.",
        marks: 10,
        wordLimit: 150,
        difficulty: "Medium",
        source: "UPSC Civil Services Mains 2024 - GS I",
        isPYQ: true,
        isActive: true
      },
      {
        questionType: "PYQ",
        examCode: "UPSC_CSE",
        examYear: 2024,
        paperCode: "MAINS_GS1",
        subject: "General Studies Paper I",
        chapter: "Modern Indian History",
        topic: "Freedom Struggle & Personalities",
        questionText: "How did the radicalisation of the Indian national movement during the 1920s and 1930s shape the constitutional and political discourse leading to independence?",
        marks: 15,
        wordLimit: 250,
        difficulty: "Hard",
        source: "UPSC Civil Services Mains 2024 - GS I",
        isPYQ: true,
        isActive: true
      },
      {
        questionType: "PYQ",
        examCode: "UPSC_CSE",
        examYear: 2024,
        paperCode: "MAINS_GS2",
        subject: "General Studies Paper II",
        chapter: "Indian Constitution",
        topic: "Federalism & Constitutionalism",
        questionText: "Examine the changing dynamics of center-state relations in India in the wake of recent fiscal federalism debates and cooperative federalism initiatives.",
        marks: 10,
        wordLimit: 150,
        difficulty: "Medium",
        source: "UPSC Civil Services Mains 2024 - GS II",
        isPYQ: true,
        isActive: true
      },
      {
        questionType: "PYQ",
        examCode: "UPSC_CSE",
        examYear: 2023,
        paperCode: "MAINS_GS2",
        subject: "General Studies Paper II",
        chapter: "Parliament and State Legislatures",
        topic: "Legislative Oversight",
        questionText: "Discuss the efficacy of parliamentary committees in ensuring executive accountability and suggest measures to strengthen their legislative oversight role.",
        marks: 15,
        wordLimit: 250,
        difficulty: "Hard",
        source: "UPSC Civil Services Mains 2023 - GS II",
        isPYQ: true,
        isActive: true
      },
      {
        questionType: "PYQ",
        examCode: "UPSC_CSE",
        examYear: 2024,
        paperCode: "MAINS_GS3",
        subject: "General Studies Paper III",
        chapter: "Indian Economy",
        topic: "Inclusive Growth & Infrastructure",
        questionText: "Analyze the role of digital public infrastructure (DPI) in transforming financial inclusion, taxation efficiency, and public service delivery in India.",
        marks: 10,
        wordLimit: 150,
        difficulty: "Medium",
        source: "UPSC Civil Services Mains 2024 - GS III",
        isPYQ: true,
        isActive: true
      },
      {
        questionType: "PYQ",
        examCode: "UPSC_CSE",
        examYear: 2024,
        paperCode: "MAINS_GS3",
        subject: "General Studies Paper III",
        chapter: "Environment and Ecology",
        topic: "Climate Change & Conservation",
        questionText: "What are the key objectives of the National Green Hydrogen Mission? Discuss the technological and economic challenges in scaling green hydrogen production in India.",
        marks: 15,
        wordLimit: 250,
        difficulty: "Hard",
        source: "UPSC Civil Services Mains 2024 - GS III",
        isPYQ: true,
        isActive: true
      },
      {
        questionType: "PYQ",
        examCode: "UPSC_CSE",
        examYear: 2024,
        paperCode: "MAINS_GS4",
        subject: "General Studies Paper IV",
        chapter: "Ethics and Human Interface",
        topic: "Human Values & Integrity",
        questionText: "What is emotional intelligence and why is it considered a critical competency for civil servants in managing public crises and administrative stress? Illustrate with examples.",
        marks: 10,
        wordLimit: 150,
        difficulty: "Medium",
        source: "UPSC Civil Services Mains 2024 - GS IV",
        isPYQ: true,
        isActive: true
      },
      {
        questionType: "PYQ",
        examCode: "UPSC_CSE",
        examYear: 2024,
        paperCode: "MAINS_GS4",
        subject: "General Studies Paper IV",
        chapter: "Probity in Governance",
        topic: "Corruption & Transparency",
        questionText: "Corporate social responsibility (CSR) goes beyond charity and philanthropy. Discuss how ethical corporate governance contributes to sustainable national development.",
        marks: 15,
        wordLimit: 250,
        difficulty: "Hard",
        source: "UPSC Civil Services Mains 2024 - GS IV",
        isPYQ: true,
        isActive: true
      },
      {
        questionType: "PYQ",
        examCode: "UPSC_CSE",
        examYear: 2024,
        paperCode: "MAINS_ESSAY",
        subject: "Essay",
        topic: "Philosophical & Societal Values",
        questionText: "Wisdom is knowing what to do next; virtue is doing it. (Philosophical Essay)",
        marks: 125,
        wordLimit: 1000,
        difficulty: "Hard",
        source: "UPSC Civil Services Mains 2024 - Essay",
        isPYQ: true,
        isActive: true
      },
      {
        questionType: "PYQ",
        examCode: "UPSC_CSE",
        examYear: 2023,
        paperCode: "MAINS_ESSAY",
        subject: "Essay",
        topic: "Science, Technology & Society",
        questionText: "Steps taken by you are more important than the destination, provided the steps are taken with integrity.",
        marks: 125,
        wordLimit: 1000,
        difficulty: "Hard",
        source: "UPSC Civil Services Mains 2023 - Essay",
        isPYQ: true,
        isActive: true
      }
    ];

    for (const q of sampleMainsQuestions) {
      const exists = await Question.findOne({ questionText: q.questionText, examCode: "UPSC_CSE" });
      if (!exists) {
        await Question.create(q);
      }
    }
  }

  const questions = await Question.find(filter).sort({ examYear: -1, createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, "UPSC Questions retrieved", questions));
});
