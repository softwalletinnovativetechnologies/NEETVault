import mongoose from "mongoose";
import dotenv from "dotenv";
import UPSCSyllabus from "./src/models/UPSCSyllabus.model.js";
import Exam from "./src/models/Exam.model.js";

dotenv.config({ path: ".env" });

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    const exam = await Exam.findOne({ code: "UPSC_CSE" });
    if (!exam) {
      console.error("UPSC Exam not found");
      process.exit(1);
    }

    const gs1Syllabus = {
      paper: "MAINS_GS1",
      subject: "General Studies Paper I",
      topics: [
        { 
          name: "Indian Heritage and Culture", 
          description: "Comprehensive study of Indian heritage and culture.",
          conceptExplanation: "Covers Indian art forms, literature, architecture, sculpture, paintings, performing arts, and cultural traditions from ancient to modern times.",
          importantFacts: ["UNESCO World Heritage Sites in India", "Classical languages of India"],
          revisionPoints: ["Timeline of architectural evolution", "Key features of classical dance forms"]
        },
        { 
          name: "Modern Indian History", 
          description: "Significant events from the middle of the eighteenth century to the present.",
          conceptExplanation: "Covers British expansion, socio-religious reform movements, Revolt of 1857, Indian National Movement, and freedom struggle stages.",
          importantFacts: ["1857 Revolt causes", "Key personalities like Gandhi, Nehru, Patel"],
          revisionPoints: ["Chronology of major movements", "Impact of British economic policies"]
        },
        { 
          name: "Post-Independence India", 
          description: "Consolidation and reorganisation within the country.",
          conceptExplanation: "Covers integration of princely states, linguistic reorganisation, and nation-building after independence.",
          importantFacts: ["States Reorganisation Act 1956", "Role of Sardar Patel"],
          revisionPoints: ["Challenges of integration", "Major post-independence developments"]
        },
        { 
          name: "World History", 
          description: "Events from the 18th century including industrial revolution, world wars, and political philosophies.",
          conceptExplanation: "Covers Industrial Revolution, World Wars, colonisation, decolonisation, and political philosophies like communism and capitalism.",
          importantFacts: ["Causes of World War I and II", "Impact of French Revolution"],
          revisionPoints: ["Redrawing of national boundaries", "Effects of political philosophies on society"]
        },
        { 
          name: "Indian Society", 
          description: "Salient features of Indian society and diversity.",
          conceptExplanation: "Covers diversity, role of women, population issues, poverty, urbanisation, globalisation, and social empowerment.",
          importantFacts: ["Demographic trends in India", "Impact of globalisation on culture"],
          revisionPoints: ["Challenges of communalism and regionalism", "Secularism in Indian context"]
        },
        { 
          name: "Geography of the World and India", 
          description: "Physical geography, resources, and geophysical phenomena.",
          conceptExplanation: "Covers physical geography, natural resources, industrial location, geophysical phenomena like earthquakes and cyclones, and environmental changes.",
          importantFacts: ["Factors affecting industrial location", "Types of geophysical disasters"],
          revisionPoints: ["Distribution of key natural resources", "Impact of climate change on flora and fauna"]
        }
      ]
    };

    // Delete all records with paper MAINS_GS1
    await UPSCSyllabus.deleteMany({ paper: "MAINS_GS1" });
    console.log("All old GS1 syllabus records deleted");
    
    // Create new record
    await UPSCSyllabus.create({ exam: exam._id, ...gs1Syllabus });
    console.log("GS1 syllabus created with full content");

    // Also update the controller's logic if needed, but this script is sufficient for seeding
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
