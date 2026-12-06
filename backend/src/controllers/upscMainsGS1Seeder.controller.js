import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import UPSCSyllabus from "../models/UPSCSyllabus.model.js";
import Exam from "../models/Exam.model.js";

export const seedGS1Syllabus = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ code: "UPSC_CSE" });
  if (!exam) {
    return res.status(404).json(new ApiResponse(404, "UPSC Exam not found"));
  }

  const gs1Syllabus = {
    paper: "MAINS_GS1",
    subject: "General Studies Paper I",
    topics: [
      // A. Indian Heritage and Culture
      { 
        name: "Indian Heritage and Culture", 
        description: "Comprehensive study of Indian heritage and culture.",
        conceptExplanation: "Covers Indian art forms, literature, architecture, sculpture, paintings, performing arts, and cultural traditions from ancient to modern times.",
        importantFacts: ["UNESCO World Heritage Sites in India", "Classical languages of India"],
        revisionPoints: ["Timeline of architectural evolution", "Key features of classical dance forms"]
      },
      // B. Modern Indian History
      { 
        name: "Modern Indian History", 
        description: "Significant events from the middle of the eighteenth century to the present.",
        conceptExplanation: "Covers British expansion, socio-religious reform movements, Revolt of 1857, Indian National Movement, and freedom struggle stages.",
        importantFacts: ["1857 Revolt causes", "Key personalities like Gandhi, Nehru, Patel"],
        revisionPoints: ["Chronology of major movements", "Impact of British economic policies"]
      },
      // C. Post-Independence India
      { 
        name: "Post-Independence India", 
        description: "Consolidation and reorganisation within the country.",
        conceptExplanation: "Covers integration of princely states, linguistic reorganisation, and nation-building after independence.",
        importantFacts: ["States Reorganisation Act 1956", "Role of Sardar Patel"],
        revisionPoints: ["Challenges of integration", "Major post-independence developments"]
      },
      // D. World History
      { 
        name: "World History", 
        description: "Events from the 18th century including industrial revolution, world wars, and political philosophies.",
        conceptExplanation: "Covers Industrial Revolution, World Wars, colonisation, decolonisation, and political philosophies like communism and capitalism.",
        importantFacts: ["Causes of World War I and II", "Impact of French Revolution"],
        revisionPoints: ["Redrawing of national boundaries", "Effects of political philosophies on society"]
      },
      // E. Indian Society
      { 
        name: "Indian Society", 
        description: "Salient features of Indian society and diversity.",
        conceptExplanation: "Covers diversity, role of women, population issues, poverty, urbanisation, globalisation, and social empowerment.",
        importantFacts: ["Demographic trends in India", "Impact of globalisation on culture"],
        revisionPoints: ["Challenges of communalism and regionalism", "Secularism in Indian context"]
      },
      // F. Geography of the World
      { 
        name: "Geography of the World and India", 
        description: "Physical geography, resources, and geophysical phenomena.",
        conceptExplanation: "Covers physical geography, natural resources, industrial location, geophysical phenomena like earthquakes and cyclones, and environmental changes.",
        importantFacts: ["Factors affecting industrial location", "Types of geophysical disasters"],
        revisionPoints: ["Distribution of key natural resources", "Impact of climate change on flora and fauna"]
      }
    ]
  };

  const existing = await UPSCSyllabus.findOne({ exam: exam._id, paper: "MAINS_GS1" });
  if (existing) {
    existing.topics = gs1Syllabus.topics;
    await existing.save();
  } else {
    await UPSCSyllabus.create({ exam: exam._id, ...gs1Syllabus });
  }

  return res.status(200).json(new ApiResponse(200, "GS1 syllabus seeded successfully with comprehensive content"));
});
