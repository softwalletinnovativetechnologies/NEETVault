import mongoose from "mongoose";
import dotenv from "dotenv";
import Exam from "./src/models/Exam.model.js";
import UPSCSyllabus from "./src/models/UPSCSyllabus.model.js";
import Question from "./src/models/Question.model.js";

dotenv.config();

const gs1Data = [
  {
    paper: "PRELIMS_GS1",
    subject: "Current events of national and international importance",
    topics: [
      {
        name: "National Policies, Legislation & Governance Initiatives",
        description: "Comprehensive study of landmark legislations, government schemes (PM-KISAN, Jal Jeevan Mission, Ayushman Bharat), constitutional amendments, and administrative reforms.",
        conceptExplanation: "National governance relies on robust policy frameworks balancing welfare economics with fiscal discipline. Key focus areas include federal dynamics, digital public infrastructure (Aadhaar, UPI, DigiLocker), and judicial pronouncements affecting civil liberties.",
        importantFacts: [
          "Article 21 has been dynamically expanded to include right to privacy, clean environment, and digital access.",
          "Digital Public Infrastructure (India Stack) has enabled over 40% of global real-time digital payments.",
          "NITI Aayog acts as the premier policy think tank providing cooperative and competitive federalism inputs."
        ],
        revisionPoints: [
          "Review major central sector and centrally sponsored schemes launched in the last 2 years.",
          "Memorize key committees and commissions (e.g., Punchhi Commission on Centre-State relations).",
          "Understand statutory bodies vs. constitutional bodies."
        ],
        order: 1
      },
      {
        name: "International Relations, Multilateral Summits & Geopolitics",
        description: "Analysis of India's foreign policy doctrines (Neighborhood First, Act East, Indo-Pacific Strategy), major multilateral groupings (G20, QUAD, BRICS, SCO), and bilateral treaties.",
        conceptExplanation: "India's foreign policy is guided by strategic autonomy and multi-alignment. Navigating great power competition while safeguarding domestic economic interests requires nuanced diplomatic positioning.",
        importantFacts: [
          "India hosted the G20 Summit in New Delhi with the theme 'Vasudhaiva Kutumbakam' (One Earth, One Family, One Future).",
          "The International Solar Alliance (ISA) headquartered in Gurugram promotes solar energy deployment globally.",
          "India is a founding member of the Quad security dialogue along with US, Japan, and Australia."
        ],
        revisionPoints: [
          "Map key international organizations and their headquarters.",
          "Track bilateral naval and military exercises (e.g., Malabar, Garuda, Yudh Abhyas).",
          "Understand trade agreements (FTAs, CEPA, CECA) signed recently."
        ],
        order: 2
      }
    ]
  },
  {
    paper: "PRELIMS_GS1",
    subject: "History of India and Indian National Movement",
    topics: [
      {
        name: "Ancient and Medieval Indian History & Art-Culture",
        description: "Indus Valley Civilization, Vedic Period, Mauryan and Gupta Empires, Bhakti & Sufi Movements, Vijayanagara Empire, Mughal Architecture and Administration.",
        conceptExplanation: "Ancient and medieval Indian history reflects profound socio-religious evolution, architectural brilliance, and vibrant trade networks linking India to Southeast Asia, Central Asia, and the Roman Empire.",
        importantFacts: [
          "Indus Valley Civilization sites like Dholavira and Lothal showcase advanced urban planning and water management.",
          "Ashokan rock-edicts are inscribed primarily in Brahmi, Kharosthi, Aramaic, and Greek scripts.",
          "The Chola Empire was renowned for naval supremacy, local self-government (Uttiramerur inscriptions), and Dravidian temple architecture."
        ],
        revisionPoints: [
          "Distinguish between Nagara, Dravida, and Vesara temple architecture styles.",
          "Note foreign travelers who visited India (Megasthenes, Hiuen Tsang, Ibn Battuta, Al-Biruni).",
          "Trace the evolution of coins and monetary systems across ancient dynasties."
        ],
        order: 1
      },
      {
        name: "Modern Indian History & Indian National Movement",
        description: "European penetration, British economic policies (Drain of Wealth), 1857 Revolt, Socio-religious reform movements, Gandhian era, Civil Disobedience, Quit India, and Partition.",
        conceptExplanation: "The Indian National Movement transitioned from elite petitioning to mass mobilization under Mahatma Gandhi, uniting diverse social strata against colonial exploitation and culminating in sovereign independence.",
        importantFacts: [
          "Dadabhai Naoroji propounded the 'Drain of Wealth' theory in his book 'Poverty and Un-British Rule in India'.",
          "The Government of India Act 1935 introduced provincial autonomy and proposed an All-India Federation.",
          "The Cabinet Mission Plan (1946) laid down the framework for the formation of the Constituent Assembly."
        ],
        revisionPoints: [
          "Chronology of major INC sessions and their presidents.",
          "Key peasant and tribal uprisings (Santhal, Moplah, Champaran, Bardoli).",
          "Role of revolutionary nationalists (Bhagat Singh, Subhas Chandra Bose, Surya Sen)."
        ],
        order: 2
      }
    ]
  },
  {
    paper: "PRELIMS_GS1",
    subject: "Indian and World Geography",
    topics: [
      {
        name: "Physical and Geomorphological Geography",
        description: "Earth's interior, plate tectonics, earthquakes, volcanoes, ocean currents, climatology (monsoons, jet streams, El Nino/La Nina), and landforms.",
        conceptExplanation: "Geomorphic processes driven by endogenic and exogenic forces shape the Earth's relief. Atmospheric circulation and oceanic currents dictate global climate patterns and agricultural productivity.",
        importantFacts: [
          "The Indian Summer Monsoon is significantly influenced by the Tibetan Plateau heating and cross-equatorial Somali Jet.",
          "El Nino Southern Oscillation (ENSO) anomalies in the Pacific Ocean severely impact Indian monsoon rainfall.",
          "Tectonic plate boundaries (convergent, divergent, transform) are hotspots for seismic and volcanic activity."
        ],
        revisionPoints: [
          "Memorize major ocean currents (warm vs. cold) and their fishing grounds.",
          "Understand Koppen's climate classification system.",
          "Analyze the structure of the atmosphere (Troposphere, Stratosphere, Mesosphere, Thermosphere)."
        ],
        order: 1
      },
      {
        name: "Indian Geography & Economic Resources",
        description: "Physiographic divisions of India, river systems, mineral and energy resources, agriculture distribution, population demographics, and industrial corridors.",
        conceptExplanation: "India's diverse physiography ranging from the Himalayas to the Peninsular plateau supports varied agro-climatic zones, rich mineral wealth, and complex demographic transitions.",
        importantFacts: [
          "Peninsular rivers (Godavari, Krishna, Cauvery) are older, graded valleys compared to perennial Himalayan rivers.",
          "Chota Nagpur plateau is known as the mineral heartland of India, rich in coal, iron ore, and mica.",
          "India's demographic dividend window is projected to peak around 2041, requiring robust skill development."
        ],
        revisionPoints: [
          "Trace major river basins and multi-purpose river valley projects.",
          "Locate key mineral reserves (Iron, Bauxite, Copper, Manganese, Uranium).",
          "Study major industrial regions and freight corridors in India."
        ],
        order: 2
      }
    ]
  },
  {
    paper: "PRELIMS_GS1",
    subject: "Indian Polity and Governance",
    topics: [
      {
        name: "Constitution, Fundamental Rights, DPSP & Judiciary",
        description: "Preamble, Fundamental Rights, Directive Principles of State Policy, Fundamental Duties, Amendment procedures, Supreme Court and High Courts jurisdiction.",
        conceptExplanation: "The Indian Constitution is a living document establishing a parliamentary democracy anchored in constitutional supremacy, rule of law, separation of powers, and judicial review.",
        importantFacts: [
          "Basic Structure Doctrine was propounded by the Supreme Court in the landmark Kesavananda Bharati case (1973).",
          "Article 32 is described by Dr. B.R. Ambedkar as the 'heart and soul' of the Constitution.",
          "Public Interest Litigation (PIL) relaxed the rule of locus standi, democratizing access to justice for marginalized sections."
        ],
        revisionPoints: [
          "Compare writ jurisdictions of Supreme Court (Article 32) and High Courts (Article 226).",
          "Memorize important constitutional amendment acts (42nd, 44th, 73rd, 74th, 103rd, 106th).",
          "Distinguish between justiciable and non-justiciable rights."
        ],
        order: 1
      },
      {
        name: "Federalism, Panchayati Raj & Constitutional Bodies",
        description: "Centre-state legislative, administrative and financial relations, emergency provisions, local self-government, Election Commission, CAG, UPSC, Finance Commission.",
        conceptExplanation: "Indian federalism has a unitary bias ('quasi-federal'). Local self-governments (73rd and 74th amendments) deepen grassroots democracy and decentralized planning.",
        importantFacts: [
          "Article 280 establishes the Finance Commission to recommend tax devolution between Centre and States.",
          "The 73rd and 74th Constitutional Amendment Acts mandate reservation of not less than one-third of seats for women in local bodies.",
          "The Comptroller and Auditor General (CAG) acts as the guardian of the public purse and external auditor of government accounts."
        ],
        revisionPoints: [
          "Review provisions under Part IX and Part IXA of the Constitution.",
          "Understand roles and tenure of constitutional authorities (Election Commissioners, UPSC Chairman, CAG).",
          "Analyze emergency provisions (Articles 352, 356, 360)."
        ],
        order: 2
      }
    ]
  },
  {
    paper: "PRELIMS_GS1",
    subject: "Economic and Social Development",
    topics: [
      {
        name: "Macroeconomic Growth, Inflation, Banking & Budgeting",
        description: "National income accounting, GDP estimation, inflation types (CPI, WPI), monetary policy (RBI, Repo rate, CRR), fiscal policy, taxation reforms, banking sector.",
        conceptExplanation: "Sustainable economic development requires macroeconomic stability, robust banking intermediation, financial inclusion, and productive capital formation.",
        importantFacts: [
          "Inflation targeting framework mandates the RBI to maintain CPI inflation at 4% with a tolerance band of +/- 2%.",
          "Unified Payments Interface (UPI) has revolutionized retail digital transactions in India.",
          "Insolvency and Bankruptcy Code (IBC) has streamlined corporate debt resolution and asset recovery."
        ],
        revisionPoints: [
          "Understand components of fiscal deficit, revenue deficit, and primary deficit.",
          "Review tools of monetary policy (Repo, Reverse Repo, SDF, MSF, CRR, SLR, OMO).",
          "Study priority sector lending (PSL) norms and non-performing assets (NPAs)."
        ],
        order: 1
      },
      {
        name: "Sustainable Development, Poverty, Inclusion & Social Schemes",
        description: "Poverty estimation (Tendulkar, Rangarajan committees), unemployment metrics, Human Development Index (HDI), social sector schemes (MGNREGA, PMAY, National Health Mission).",
        conceptExplanation: "Inclusive growth ensures that the benefits of economic expansion are equitably distributed across all social groups, bridging regional and gender disparities.",
        importantFacts: [
          "Multidimensional Poverty Index (MPI) measures poverty across health, education, and standard of living indicators.",
          "MGNREGA guarantees 100 days of wage employment per financial year to every rural household whose adult members volunteer for unskilled manual work.",
          "Ayushman Bharat PM-JAY provides health assurance up to 5 lakh rupees per family per year for secondary and tertiary care hospitalization."
        ],
        revisionPoints: [
          "Review key indicators of UNDP Human Development Report.",
          "Analyze trends in labor force participation rate (LFPR) and unemployment rates.",
          "Study flagship welfare schemes targeting women, children, farmers, and tribals."
        ],
        order: 2
      }
    ]
  },
  {
    paper: "PRELIMS_GS1",
    subject: "Environmental Ecology, Biodiversity and Climate Change",
    topics: [
      {
        name: "Ecology, Biodiversity, Climate Change & Conventions",
        description: "Ecosystem dynamics, food webs, biodiversity hotspots, IUCN red list categories, wildlife protection acts, climate change mitigation, UNFCCC, IPCC reports, COP summits.",
        conceptExplanation: "Ecological balance is vital for planetary survival. International treaties and national conservation frameworks aim to curb greenhouse gas emissions and halt biodiversity loss.",
        importantFacts: [
          "India has 4 designated biodiversity hotspots: the Himalayas, the Western Ghats, the Indo-Burma region, and Sundaland.",
          "The Paris Agreement aims to hold global temperature rise well below 2°C above pre-industrial levels, pursuing efforts to limit it to 1.5°C.",
          "Project Tiger and Project Elephant have significantly bolstered endangered megafauna populations in India."
        ],
        revisionPoints: [
          "Memorize key international environmental conventions (Ramsar, CITES, CMS, CBD, UNFCCC, Minotamata, Basel, Stockholm).",
          "Understand national wildlife sanctuaries, national parks, and tiger reserves.",
          "Review India's Nationally Determined Contributions (NDCs) under the Paris Agreement."
        ],
        order: 1
      },
      {
        name: "Environmental Pollution, EIA & Renewable Energy",
        description: "Air and water pollution, e-waste management, plastic waste regulations, Environmental Impact Assessment (EIA) process, renewable energy (Solar, Wind, Green Hydrogen).",
        conceptExplanation: "Mitigating environmental degradation requires stringent pollution control regulations, transparent impact assessments, and rapid transition toward clean energy sources.",
        importantFacts: [
          "National Clean Air Programme (NCAP) targets a 40% reduction in particulate matter concentrations in target cities.",
          "India aims to achieve 500 GW of non-fossil energy capacity by 2030 and net-zero emissions by 2070.",
          "Extended Producer Responsibility (EPR) holds manufacturers accountable for the entire lifecycle of their products, especially plastics and e-waste."
        ],
        revisionPoints: [
          "Study Air and Water (Prevention and Control of Pollution) Acts.",
          "Review stages of the Environmental Impact Assessment (EIA) cycle.",
          "Understand National Green Hydrogen Mission objectives and incentives."
        ],
        order: 2
      }
    ]
  },
  {
    paper: "PRELIMS_GS1",
    subject: "General Science",
    topics: [
      {
        name: "General Physics, Chemistry & Everyday Science",
        description: "Mechanics, optics, electromagnetism, atomic structure, chemical bonding, acids, bases, polymers, alloys, nanotechnology, and biotechnology.",
        conceptExplanation: "Scientific principles govern everyday technological applications. Understanding basic physics and chemistry is essential for evaluating scientific advancements and public health measures.",
        importantFacts: [
          "Graphene is a single-layer carbon lattice with extraordinary electrical and thermal conductivity.",
          "CRISPR-Cas9 gene editing technology enables precise modification of DNA sequences.",
          "Light Emitting Diodes (LEDs) operate on electroluminescence, significantly reducing power consumption."
        ],
        revisionPoints: [
          "Review applications of isotopes in medicine and carbon dating.",
          "Understand electromagnetic spectrum from radio waves to gamma rays.",
          "Study properties of polymers, catalysts, and smart materials."
        ],
        order: 1
      },
      {
        name: "Space Technology, Biotechnology, Defense & IT",
        description: "ISRO missions (Chandrayaan, Gaganyaan, Aditya-L1), biotechnology (GMOs, mRNA vaccines), artificial intelligence, quantum computing, cybersecurity, defense technology.",
        conceptExplanation: "Cutting-edge technologies like space exploration, quantum computing, and biotechnology drive strategic self-reliance and socio-economic transformation.",
        importantFacts: [
          "Chandrayaan-3 successfully landed near the lunar south pole, making India the fourth nation to soft-land on the Moon.",
          "Aditya-L1 is India's first solar observatory mission placed in a halo orbit around the Lagrange point L1.",
          "Quantum Key Distribution (QKD) ensures hack-proof communication using quantum mechanics."
        ],
        revisionPoints: [
          "Track ISRO launch vehicles (PSLV, GSLV Mk-III / LVM3, SSLV).",
          "Understand biotechnology terms (mRNA, vectors, stem cells, biosimilars).",
          "Review India's defense acquisitions and missile technology programs (Agni, BrahMos, Akash)."
        ],
        order: 2
      }
    ]
  }
];

const seedGS1Directly = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
    console.log("Connected to MongoDB for direct seeding...");

    let exam = await Exam.findOne({ code: "UPSC_CSE" });
    if (!exam) {
      exam = await Exam.create({
        code: "UPSC_CSE",
        name: "UPSC Civil Services Examination",
        description: "Civil Services Examination conducted by UPSC for IAS, IPS, IFS and other central services."
      });
    }

    for (const item of gs1Data) {
      await UPSCSyllabus.findOneAndUpdate(
        { exam: exam._id, paper: item.paper, subject: item.subject },
        { exam: exam._id, ...item, isActive: true },
        { upsert: true, new: true }
      );
      console.log(`Seeded GS1 section: ${item.subject}`);
    }

    const count = await UPSCSyllabus.countDocuments({ paper: "PRELIMS_GS1", isActive: true });
    console.log(`Total PRELIMS_GS1 sections in DB now: ${count}`);
    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
};

seedGS1Directly();
