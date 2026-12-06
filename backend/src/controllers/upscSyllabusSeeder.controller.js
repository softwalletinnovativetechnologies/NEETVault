import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import UPSCSyllabus from "../models/UPSCSyllabus.model.js";
import Exam from "../models/Exam.model.js";

export const seedUPSCSyllabus = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ code: "UPSC_CSE" });
  if (!exam) {
    return res.status(404).json(new ApiResponse(404, "UPSC Exam not found"));
  }

  const syllabusData = [
    {
      paper: "PRELIMS_GS1",
      subject: "General Studies Paper I",
      topics: [
        { name: "Current events of national and international importance" },
        { name: "History of India and Indian National Movement" },
        { name: "Indian and World Geography" },
        { name: "Indian Polity and Governance" },
        { name: "Economic and Social Development" },
        { name: "Environment and Ecology" },
        { name: "General Science" }
      ]
    },
    {
      paper: "PRELIMS_CSAT",
      subject: "CSAT / Paper II",
      topics: [
        { name: "Comprehension" },
        { name: "Interpersonal skills including communication skills" },
        { name: "Logical reasoning and analytical ability" },
        { name: "Decision-making and problem-solving" },
        { name: "General mental ability" },
        { name: "Basic numeracy" },
        { name: "Data interpretation" }
      ]
    }
  ];

  for (const item of syllabusData) {
    const exists = await UPSCSyllabus.findOne({ exam: exam._id, paper: item.paper, subject: item.subject });
    if (!exists) {
      await UPSCSyllabus.create({ exam: exam._id, ...item });
    }
  }

  return res.status(200).json(new ApiResponse(200, "Prelims syllabus seeded successfully"));
});
