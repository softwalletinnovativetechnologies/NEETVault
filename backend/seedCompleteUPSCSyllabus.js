import dotenv from "dotenv";
import mongoose from "mongoose";
import Exam from "./src/models/Exam.model.js";
import Subject from "./src/models/Subject.model.js";
import Chapter from "./src/models/Chapter.model.js";
import Topic from "./src/models/Topic.model.js";
import UPSCOptionalSubject from "./src/models/UPSCOptionalSubject.model.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

const UPSC_CORE_SYLLABUS = [
  {
    name: "Prelims GS Paper I",
    description: "Civil Services Preliminary Examination - Paper I",
    displayOrder: 1,
    chapters: [
      {
        name: "Current Events & National/International Importance",
        displayOrder: 1,
        topics: [
          { name: "National Current Affairs & Policies", description: "Government schemes, socio-economic policies, landmark Supreme Court judgments", displayOrder: 1 },
          { name: "International Relations & Summits", description: "G20, UN, BRICS, bilateral treaties, international organizations", displayOrder: 2 }
        ]
      },
      {
        name: "History of India & Indian National Movement",
        displayOrder: 2,
        topics: [
          { name: "Ancient Indian History", description: "Indus Valley Civilization, Vedic age, Buddhism, Jainism, Mauryans, Guptas", displayOrder: 1 },
          { name: "Medieval Indian History", description: "Delhi Sultanate, Mughal Empire, Vijayanagara, Bhakti & Sufi movements", displayOrder: 2 },
          { name: "Modern Indian History & Freedom Struggle", description: "1857 Revolt, Indian National Congress, Gandhian era, revolutionaries, transfer of power", displayOrder: 3 }
        ]
      },
      {
        name: "Indian & World Geography",
        displayOrder: 3,
        topics: [
          { name: "Physical Geography", description: "Geomorphology, climatology, oceanography, biogeography", displayOrder: 1 },
          { name: "Indian Geography", description: "Physiography, drainage systems, climate, monsoon, soils, natural vegetation, minerals", displayOrder: 2 },
          { name: "Economic & Human Geography", description: "World and Indian agriculture, industries, demographics, urbanization", displayOrder: 3 }
        ]
      },
      {
        name: "Indian Polity & Governance",
        displayOrder: 4,
        topics: [
          { name: "Constitution & Polity", description: "Preamble, fundamental rights, DPSP, parliament, judiciary, federalism, local government", displayOrder: 1 },
          { name: "Governance & Rights Issues", description: "Public policy, rights issues, transparency, accountability, e-governance", displayOrder: 2 }
        ]
      },
      {
        name: "Economic & Social Development",
        displayOrder: 5,
        topics: [
          { name: "Indian Economy", description: "Growth, development, inflation, poverty, inclusion, budgeting, taxation, banking", displayOrder: 1 },
          { name: "Sustainable Development & Social Sector", description: "Poverty alleviation, social security schemes, health, education, demographics", displayOrder: 2 }
        ]
      },
      {
        name: "Environmental Ecology & Climate Change",
        displayOrder: 6,
        topics: [
          { name: "Ecology & Biodiversity", description: "Ecosystems, biodiversity hotspots, flora and fauna conservation, Wildlife Protection Act", displayOrder: 1 },
          { name: "Climate Change & Pollution", description: "Global warming, UNFCCC, carbon crediting, environmental pollution, conventions", displayOrder: 2 }
        ]
      },
      {
        name: "General Science",
        displayOrder: 7,
        topics: [
          { name: "Physics, Chemistry & Biology Basics", description: "Everyday science, biotechnology, space technology, defense tech, health and disease", displayOrder: 1 }
        ]
      }
    ]
  },
  {
    name: "Prelims CSAT Paper II",
    description: "Civil Services Preliminary Examination - Paper II (Qualifying)",
    displayOrder: 2,
    chapters: [
      {
        name: "Comprehension & Communication",
        displayOrder: 1,
        topics: [
          { name: "Reading Comprehension Passages", description: "Critical passage analysis, inference drawing, underlying tone evaluation", displayOrder: 1 },
          { name: "Interpersonal & Communication Skills", description: "Active listening, verbal and non-verbal professional communication", displayOrder: 2 }
        ]
      },
      {
        name: "Logical Reasoning & Analytical Ability",
        displayOrder: 2,
        topics: [
          { name: "Logical Deduction & Syllogisms", description: "Statement-assumption, statement-argument, course of action, syllogism", displayOrder: 1 },
          { name: "Analytical Reasoning", description: "Blood relations, seating arrangements, directions, puzzles, cube folding", displayOrder: 2 }
        ]
      },
      {
        name: "Quantitative Aptitude & Data Interpretation",
        displayOrder: 3,
        topics: [
          { name: "Basic Numeracy & Arithmetic", description: "Number systems, percentages, profit & loss, ratio & proportion, time & work, speed & distance", displayOrder: 1 },
          { name: "Data Interpretation", description: "Bar graphs, pie charts, tabular data analysis, data sufficiency", displayOrder: 2 }
        ]
      }
    ]
  },
  {
    name: "Essay Paper",
    description: "Civil Services Mains Examination - Essay Paper",
    displayOrder: 3,
    chapters: [
      {
        name: "Philosophical & Reflective Essays",
        displayOrder: 1,
        topics: [
          { name: "Ethics & Human Values", description: "Essays on morality, consciousness, wisdom, happiness and modern existential challenges", displayOrder: 1 },
          { name: "Society & Polity Reflections", description: "Democracy, freedom, justice, education and societal transformation", displayOrder: 2 }
        ]
      },
      {
        name: "Current Socio-Economic & Developmental Essays",
        displayOrder: 2,
        topics: [
          { name: "Technology & Environment", description: "AI ethics, climate crisis, sustainable development and globalization", displayOrder: 1 },
          { name: "Governance & Economic Growth", description: "Inclusive growth, cooperative federalism, and global geopolitics", displayOrder: 2 }
        ]
      }
    ]
  },
  {
    name: "Mains GS Paper I",
    description: "Indian Heritage and Culture, History and Geography of the World and Society",
    displayOrder: 4,
    chapters: [
      {
        name: "Indian Heritage & Culture",
        displayOrder: 1,
        topics: [
          { name: "Art Forms, Literature & Architecture", description: "Indian architecture from ancient to modern times, sculpture, paintings, classical dances, music", displayOrder: 1 }
        ]
      },
      {
        name: "Modern Indian History",
        displayOrder: 2,
        topics: [
          { name: "Freedom Struggle & Personalities", description: "Significant events, contributions of freedom fighters from various parts of the country", displayOrder: 1 },
          { name: "Post-Independence Consolidation", description: "Reorganization of states, tribal integration, linguistic reorganization", displayOrder: 2 }
        ]
      },
      {
        name: "World History & Indian Society",
        displayOrder: 3,
        topics: [
          { name: "World History", description: "Industrial revolution, world wars, redrawing of national boundaries, decolonization, communism, capitalism", displayOrder: 1 },
          { name: "Salient Features of Indian Society", description: "Diversity, role of women, population, poverty, developmental issues, globalization on society", displayOrder: 2 },
          { name: "Secularism, Communalism & Regionalism", description: "Communalism, regionalism and secularism in Indian polity and society", displayOrder: 3 }
        ]
      },
      {
        name: "World & Indian Geography",
        displayOrder: 4,
        topics: [
          { name: "Physical Geography of the World", description: "Distribution of key natural resources across the world, seismology, ocean currents", displayOrder: 1 },
          { name: "Geographical Factors in Location of Industries", description: "Primary, secondary and tertiary sector industries across India and the world", displayOrder: 2 }
        ]
      }
    ]
  },
  {
    name: "Mains GS Paper II",
    description: "Governance, Constitution, Polity, Social Justice and International Relations",
    displayOrder: 5,
    chapters: [
      {
        name: "Indian Constitution & Polity",
        displayOrder: 1,
        topics: [
          { name: "Constitutional Evolution & Features", description: "Historical underpinnings, evolution, amendments, basic structure doctrine", displayOrder: 1 },
          { name: "Functions of Union and States", description: "Devolution of powers up to local levels, challenges therein", displayOrder: 2 },
          { name: "Separation of Powers & Dispute Redressal", description: "Comparison of Indian constitutional scheme with other countries", displayOrder: 3 }
        ]
      },
      {
        name: "Governance & Transparency",
        displayOrder: 2,
        topics: [
          { name: "Government Policies & Interventions", description: "Development processes and development industry, NGO, SHGs, pressure groups", displayOrder: 1 },
          { name: "Statutory, Regulatory & Quasi-Judicial Bodies", description: "Role, functioning and accountability of statutory and regulatory bodies", displayOrder: 2 }
        ]
      },
      {
        name: "Social Justice & Welfare",
        displayOrder: 3,
        topics: [
          { name: "Welfare Schemes for Vulnerable Sections", description: "Center and state schemes for vulnerable populations, performance and mechanisms", displayOrder: 1 },
          { name: "Issues Relating to Health, Education & Human Resources", description: "Social sector development and poverty/hunger challenges", displayOrder: 2 }
        ]
      },
      {
        name: "International Relations",
        displayOrder: 4,
        topics: [
          { name: "India and its Neighborhood", description: "Bilateral, regional and global groupings involving India", displayOrder: 1 },
          { name: "Effect of Policies of Developed Countries", description: "Indian diaspora, international institutions and multilateral forums", displayOrder: 2 }
        ]
      }
    ]
  },
  {
    name: "Mains GS Paper III",
    description: "Technology, Economic Development, Bio-diversity, Environment, Security and Disaster Management",
    displayOrder: 6,
    chapters: [
      {
        name: "Indian Economy & Resource Mobilization",
        displayOrder: 1,
        topics: [
          { name: "Inclusive Growth & Budgeting", description: "Resource mobilization, growth, employment, land reforms, food security", displayOrder: 1 },
          { name: "Infrastructure & Investment Models", description: "Energy, ports, roads, airports, railways, PPP models", displayOrder: 2 }
        ]
      },
      {
        name: "Science & Technology",
        displayOrder: 2,
        topics: [
          { name: "Developments and Applications", description: "IT, space, computers, robotics, nano-technology, biotechnology, intellectual property rights", displayOrder: 1 }
        ]
      },
      {
        name: "Environment & Conservation",
        displayOrder: 3,
        topics: [
          { name: "Conservation & Environmental Impact Assessment", description: "Environmental pollution and degradation, EIA framework", displayOrder: 1 }
        ]
      },
      {
        name: "Security & Disaster Management",
        displayOrder: 4,
        topics: [
          { name: "Internal Security Challenges", description: "Linkages between development and spread of extremism, cyber security, money laundering", displayOrder: 1 },
          { name: "Disaster Management", description: "Disaster and disaster management preparedness and response", displayOrder: 2 }
        ]
      }
    ]
  },
  {
    name: "Mains GS Paper IV",
    description: "Ethics, Integrity and Aptitude",
    displayOrder: 7,
    chapters: [
      {
        name: "Ethics & Human Interface",
        displayOrder: 1,
        topics: [
          { name: "Essence & Determinants of Ethics", description: "Human actions, dimensions of ethics, ethics in private and public relationships", displayOrder: 1 },
          { name: "Human Values & Role of Leaders", description: "Lessons from lives and teachings of great leaders, reformers and administrators", displayOrder: 2 }
        ]
      },
      {
        name: "Attitude, Aptitude & Emotional Intelligence",
        displayOrder: 2,
        topics: [
          { name: "Attitude & Emotional Intelligence", description: "Content, structure, function, moral influence, concepts and utilities in administration", displayOrder: 1 }
        ]
      },
      {
        name: "Probity in Governance & Case Studies",
        displayOrder: 3,
        topics: [
          { name: "Public Service Values & RTI", description: "Status quo in probity, philosophical basis of governance, corruption challenges", displayOrder: 1 },
          { name: "Case Studies on Above Issues", description: "Practical problem solving and ethical dilemma analysis in civil services", displayOrder: 2 }
        ]
      }
    ]
  }
];

async function seedCompleteUPSCSyllabus() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected to:", MONGO_URI);

    const upscExam = await Exam.findOne({ code: "UPSC_CSE" });
    if (!upscExam) {
      console.error("❌ UPSC_CSE exam not found in Exam collection. Run seedExams.js first.");
      process.exit(1);
    }

    console.log(`📌 Found Exam: ${upscExam.name} (${upscExam._id})`);

    // 1. Seed Core Syllabus (Prelims, Mains GS I-IV, Essay)
    for (const subjData of UPSC_CORE_SYLLABUS) {
      let subject = await Subject.findOne({ exam: upscExam._id, name: subjData.name });
      if (!subject) {
        subject = await Subject.create({
          exam: upscExam._id,
          name: subjData.name,
          description: subjData.description,
          displayOrder: subjData.displayOrder,
          isActive: true
        });
        console.log(`✅ Created Core Subject: ${subject.name}`);
      } else {
        subject.description = subjData.description;
        subject.displayOrder = subjData.displayOrder;
        subject.isActive = true;
        await subject.save();
        console.log(`🔄 Updated Core Subject: ${subject.name}`);
      }

      for (const chapData of subjData.chapters) {
        let chapter = await Chapter.findOne({ subject: subject._id, name: chapData.name });
        if (!chapter) {
          chapter = await Chapter.create({
            subject: subject._id,
            exam: upscExam._id,
            name: chapData.name,
            displayOrder: chapData.displayOrder,
            isActive: true
          });
        } else {
          chapter.displayOrder = chapData.displayOrder;
          chapter.isActive = true;
          await chapter.save();
        }

        for (const topData of chapData.topics) {
          await Topic.findOneAndUpdate(
            { chapter: chapter._id, name: topData.name },
            {
              $set: {
                subject: subject._id,
                exam: upscExam._id,
                description: topData.description,
                displayOrder: topData.displayOrder,
                isActive: true
              }
            },
            { upsert: true, new: true }
          );
        }
      }
    }

    // 2. Seed All 48 Optional Subjects from UPSCOptionalSubject collection as Subjects/Chapters/Topics for UPSC_CSE
    const optionalSubjects = await UPSCOptionalSubject.find({ isActive: true });
    console.log(`📌 Found ${optionalSubjects.length} Optional Subjects to integrate into Syllabus tree.`);

    let optionalDisplayOrder = 10;
    for (const opt of optionalSubjects) {
      const subjectName = `Optional: ${opt.name}`;
      let subject = await Subject.findOne({ exam: upscExam._id, name: subjectName });
      if (!subject) {
        subject = await Subject.create({
          exam: upscExam._id,
          name: subjectName,
          description: `Official UPSC Optional Subject: ${opt.name} (Paper I & II)`,
          displayOrder: optionalDisplayOrder++,
          isActive: true
        });
      } else {
        subject.displayOrder = optionalDisplayOrder++;
        subject.isActive = true;
        await subject.save();
      }

      // Process Paper I & Paper II from syllabus array or fallback to paperI / paperII strings
      const papers = opt.syllabus && opt.syllabus.length > 0 ? opt.syllabus : [
        { paper: "PAPER_I", topics: [{ name: "Paper I Comprehensive Syllabus", description: opt.paperI || "Paper I topics", order: 1 }] },
        { paper: "PAPER_II", topics: [{ name: "Paper II Comprehensive Syllabus", description: opt.paperII || "Paper II topics", order: 1 }] }
      ];

      let chapOrder = 1;
      for (const p of papers) {
        const chapName = `${opt.name} - ${p.paper === "PAPER_I" ? "Paper I" : "Paper II"}`;
        let chapter = await Chapter.findOne({ subject: subject._id, name: chapName });
        if (!chapter) {
          chapter = await Chapter.create({
            subject: subject._id,
            exam: upscExam._id,
            name: chapName,
            displayOrder: chapOrder++,
            isActive: true
          });
        } else {
          chapter.displayOrder = chapOrder++;
          chapter.isActive = true;
          await chapter.save();
        }

        let topOrder = 1;
        for (const t of (p.topics || [])) {
          await Topic.findOneAndUpdate(
            { chapter: chapter._id, name: t.name },
            {
              $set: {
                subject: subject._id,
                exam: upscExam._id,
                description: t.description || "",
                displayOrder: t.order || topOrder++,
                isActive: true
              }
            },
            { upsert: true, new: true }
          );
        }
      }
      console.log(`✅ Integrated Optional Subject: ${opt.name}`);
    }

    console.log("✅ Complete UPSC CSE Syllabus (Core + All Optionals) successfully seeded into Subject/Chapter/Topic hierarchy!");
    process.exit(0);
  } catch (error) {
    console.error("❌ UPSC Comprehensive Seeding Failed:", error);
    process.exit(1);
  }
}

seedCompleteUPSCSyllabus();
