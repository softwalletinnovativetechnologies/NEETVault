import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import UPSCSyllabus from "../models/UPSCSyllabus.model.js";
import Exam from "../models/Exam.model.js";

export const seedEssaySyllabus = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ code: "UPSC_CSE" });
  if (!exam) {
    return res.status(404).json(new ApiResponse(404, "UPSC Exam not found"));
  }

  const essaySyllabus = {
    paper: "MAINS_ESSAY",
    subject: "Essay Writing",
    topics: [
      {
        name: "Understanding the UPSC Essay Paper",
        description: "Overview of the UPSC Essay paper, marking scheme, and expectations.",
        conceptExplanation: "The UPSC Essay paper tests the candidate's ability to think critically, organize thoughts coherently, and express ideas clearly. It is not just about knowledge but about perspective and analytical depth.",
        importantFacts: ["250 marks", "Two essays of 125 marks each", "1000-1200 words per essay"],
        revisionPoints: ["Understand the demand of the question", "Brainstorming is crucial", "Maintain a balanced view"]
      },
      {
        name: "Essay structure and organization",
        description: "Structuring an essay for maximum impact.",
        conceptExplanation: "A well-structured essay includes an introduction, body paragraphs with logical flow, and a strong conclusion.",
        importantFacts: ["Introduction: 10-15%", "Body: 70-80%", "Conclusion: 10-15%"],
        revisionPoints: ["Use subheadings", "Ensure smooth transitions between paragraphs"]
      },
      {
        name: "Introduction writing techniques",
        description: "How to write compelling introductions.",
        conceptExplanation: "An introduction should hook the reader, define the scope, and state the thesis.",
        importantFacts: ["Use anecdotes, quotes, or data to start"],
        revisionPoints: ["Keep it concise", "Make it relevant to the topic"]
      },
      {
        name: "Thesis development and central arguments",
        description: "Developing a strong thesis statement.",
        conceptExplanation: "The thesis is the core argument of your essay. It should be clear, focused, and debatable.",
        importantFacts: ["Thesis should be stated early"],
        revisionPoints: ["Ensure all arguments support the thesis"]
      },
      {
        name: "Multidimensional analysis",
        description: "Analyzing topics from multiple perspectives.",
        conceptExplanation: "Use the PESTEL framework (Political, Economic, Social, Technological, Environmental, Legal) to ensure comprehensive coverage.",
        importantFacts: ["PESTEL is a powerful tool for essay writing"],
        revisionPoints: ["Cover diverse dimensions"]
      },
      {
        name: "Philosophical and abstract essays",
        description: "Handling abstract topics.",
        conceptExplanation: "Abstract essays require deep reflection and personal interpretation.",
        importantFacts: ["Focus on the underlying meaning"],
        revisionPoints: ["Connect abstract ideas to real-world examples"]
      },
      {
        name: "Social and political essays",
        description: "Writing on social and political issues.",
        conceptExplanation: "Focus on societal impact, policy implications, and constitutional values.",
        importantFacts: ["Use constitutional references"],
        revisionPoints: ["Maintain objectivity"]
      },
      {
        name: "Economic and developmental essays",
        description: "Writing on economic topics.",
        conceptExplanation: "Focus on growth, equity, sustainability, and policy analysis.",
        importantFacts: ["Use data and reports"],
        revisionPoints: ["Balance growth and development"]
      },
      {
        name: "Environmental and scientific essays",
        description: "Writing on environmental and scientific topics.",
        conceptExplanation: "Focus on sustainability, climate change, and technological impact.",
        importantFacts: ["Use scientific evidence"],
        revisionPoints: ["Discuss ethical implications"]
      },
      {
        name: "Ethical and governance-related essays",
        description: "Writing on ethics and governance.",
        conceptExplanation: "Focus on integrity, accountability, and public service values.",
        importantFacts: ["Use examples from administration"],
        revisionPoints: ["Discuss ethical dilemmas"]
      },
      {
        name: "Examples, case studies, and illustrations",
        description: "Using examples effectively.",
        conceptExplanation: "Examples make your arguments concrete and persuasive.",
        importantFacts: ["Use diverse examples"],
        revisionPoints: ["Ensure examples are relevant"]
      },
      {
        name: "Quotations and their appropriate usage",
        description: "Using quotes effectively.",
        conceptExplanation: "Quotes should enhance your argument, not just fill space.",
        importantFacts: ["Attribute quotes correctly"],
        revisionPoints: ["Use sparingly"]
      },
      {
        name: "Conclusion writing techniques",
        description: "How to write strong conclusions.",
        conceptExplanation: "A conclusion should summarize the main points and provide a forward-looking perspective.",
        importantFacts: ["End on a positive or thought-provoking note"],
        revisionPoints: ["Do not introduce new arguments"]
      },
      {
        name: "Coherence, transitions, and logical flow",
        description: "Ensuring logical flow.",
        conceptExplanation: "Use transition words and phrases to connect ideas.",
        importantFacts: ["Logical flow is essential for readability"],
        revisionPoints: ["Check for smooth transitions"]
      },
      {
        name: "Time management and word limits",
        description: "Managing time and word count.",
        conceptExplanation: "Allocate time for brainstorming, outlining, writing, and reviewing.",
        importantFacts: ["Brainstorming: 20 mins, Writing: 1 hr 40 mins, Review: 20 mins"],
        revisionPoints: ["Practice under timed conditions"]
      },
      {
        name: "Common mistakes and improvement strategies",
        description: "Avoiding common pitfalls.",
        conceptExplanation: "Common mistakes include lack of focus, poor structure, and irrelevant content.",
        importantFacts: ["Review and edit your work"],
        revisionPoints: ["Learn from feedback"]
      }
    ]
  };

  const exists = await UPSCSyllabus.findOne({ exam: exam._id, paper: "MAINS_ESSAY" });
  if (!exists) {
    await UPSCSyllabus.create({ exam: exam._id, ...essaySyllabus });
  } else {
    await UPSCSyllabus.updateOne({ _id: exists._id }, { $set: { topics: essaySyllabus.topics } });
  }

  return res.status(200).json(new ApiResponse(200, "Essay syllabus seeded successfully"));
});
