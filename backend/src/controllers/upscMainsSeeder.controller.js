import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import UPSCSyllabus from "../models/UPSCSyllabus.model.js";
import Exam from "../models/Exam.model.js";

export const seedMainsSyllabus = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ code: "UPSC_CSE" });
  if (!exam) {
    return res.status(404).json(new ApiResponse(404, "UPSC Exam not found"));
  }

  const mainsSyllabusData = [
    {
      paper: "MAINS_GS1",
      subject: "General Studies Paper I",
      topics: [
        { name: "Indian Heritage and Culture" },
        { name: "Modern Indian History" },
        { name: "Freedom Struggle" },
        { name: "Post-Independence Consolidation" },
        { name: "World History" },
        { name: "Indian Society" },
        { name: "Geography of India and the World" }
      ]
    },
    {
      paper: "MAINS_GS2",
      subject: "General Studies Paper II",
      topics: [
        { name: "Indian Constitution" },
        { name: "Federalism" },
        { name: "Parliament and State Legislatures" },
        { name: "Executive and Judiciary" },
        { name: "Governance" },
        { name: "Social Justice" },
        { name: "International Relations" }
      ]
    },
    {
      paper: "MAINS_GS3",
      subject: "General Studies Paper III",
      topics: [
        { name: "Indian Economy" },
        { name: "Agriculture" },
        { name: "Infrastructure" },
        { name: "Science and Technology" },
        { name: "Environment" },
        { name: "Disaster Management" },
        { name: "Internal Security" }
      ]
    },
    {
      paper: "MAINS_GS4",
      subject: "General Studies Paper IV",
      topics: [
        { name: "Ethics and Human Interface" },
        { name: "Attitude" },
        { name: "Aptitude and Foundational Values" },
        { name: "Emotional Intelligence" },
        { name: "Contributions of Moral Thinkers" },
        { name: "Public/Civil Service Values" },
        { name: "Probity in Governance" },
        { name: "Case Studies" }
      ]
    }
  ];

  for (const item of mainsSyllabusData) {
    const exists = await UPSCSyllabus.findOne({ exam: exam._id, paper: item.paper, subject: item.subject });
    if (!exists) {
      await UPSCSyllabus.create({ exam: exam._id, ...item });
    }
  }

  return res.status(200).json(new ApiResponse(200, "Mains syllabus seeded successfully"));
});
