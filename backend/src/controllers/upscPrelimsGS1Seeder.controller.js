import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import UPSCSyllabus from "../models/UPSCSyllabus.model.js";
import Exam from "../models/Exam.model.js";
import Question from "../models/Question.model.js";

export const seedUPSCPrelimsGS1Comprehensive = asyncHandler(async (req, res) => {
  let exam = await Exam.findOne({ code: "UPSC_CSE" });
  if (!exam) {
    exam = await Exam.create({
      code: "UPSC_CSE",
      name: "UPSC Civil Services Examination",
      description: "Civil Services Examination conducted by UPSC for IAS, IPS, IFS and other central services."
    });
  }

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
          ]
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
          ]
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
          ]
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
          ]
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
          ]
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
      ]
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
          ]
        },
        {
          name: "Federalism, Panchayati Raj & Constitutional Bodies",
          description: "Centre-state legislative, administrative and financial relations, emergency provisions, local self-government, Election Commission, CAG, UPSC, Finance Commission.",
          conceptExplanation: "Indian federalism has a unitary bias ('quasi-federal'). Local self-governments (73rd and 74th amendments) deepen grassroots democracy and decentralized planning.",
          importantFacts: [
            "Article 280 establishes the Finance Commission to recommend tax devolution between Centre and States.",
            "The Election Commission of India (Article 324) ensures free, fair, and autonomous elections.",
            "Schedule 11 and Schedule 12 enumerate functional items for Panchayats and Municipalities respectively."
          ],
          revisionPoints: [
            "Analyze recommendations of Sarkaria and Punchhi commissions on Centre-State relations.",
            "Understand the powers and functions of the Comptroller and Auditor General (CAG).",
            "Review special provisions for states under Part XXI (Articles 370, 371 series)."
          ]
        }
      ]
    },
    {
      paper: "PRELIMS_GS1",
      subject: "Economic and Social Development",
      topics: [
        {
          name: "Macroeconomics, Growth, Inflation & Banking",
          description: "National income accounting, monetary policy (RBI, Repo rate, CRR, SLR), fiscal policy, inflation, poverty, unemployment, planning, and financial inclusion.",
          conceptExplanation: "Economic development entails sustainable GDP growth coupled with equitable distribution of wealth, employment generation, price stability, and robust financial intermediation.",
          importantFacts: [
            "Inflation targeting in India is managed by the Monetary Policy Committee (MPC) maintaining CPI inflation at 4% (+/- 2%).",
            "Pradhan Mantri Jan Dhan Yojana (PMJDY) transformed financial inclusion by opening over 50 million bank accounts.",
            "GST streamlined indirect taxation by subsuming multiple state and central levies into a unified destination-based tax."
          ],
          revisionPoints: [
            "Understand different types of inflation (Cost-push, Demand-pull, Stagflation, Core inflation).",
            "Analyze tools of monetary policy (Repo, Reverse Repo, MSF, OMO, SLR, CRR).",
            "Study multi-dimensional poverty index (MPI) parameters used by NITI Aayog."
          ]
        },
        {
          name: "Agriculture, Infrastructure, Budget & External Sector",
          description: "Agricultural pricing (MSP), food security, subsidies, WTO agreements, infrastructure financing (PPP, NIP), balance of payments, exchange rate mechanisms.",
          conceptExplanation: "Agriculture forms the backbone of rural livelihoods, requiring technological modernization and climate-resilient practices. The external sector reflects trade competitiveness and forex reserve adequacy.",
          importantFacts: [
            "Commission for Agricultural Costs and Prices (CACP) recommends MSP for 22 mandated crops plus sugarcane.",
            "India's foreign exchange reserves frequently cross $650 billion, providing a robust buffer against global shocks.",
            "National Infrastructure Pipeline (NIP) aims to improve project preparation and attract investments in infrastructure."
          ],
          revisionPoints: [
            "Review WTO agreements (AoA, TRIPS, TRIMS, Peace Clause).",
            "Understand Capital Account vs. Current Account convertibility.",
            "Analyze trends in India's agricultural exports and import dependencies (e.g., edible oils, pulses)."
          ]
        }
      ]
    },
    {
      paper: "PRELIMS_GS1",
      subject: "Environment and Ecology",
      topics: [
        {
          name: "Ecology, Biodiversity, Climate Change & Conventions",
          description: "Ecosystem dynamics, food webs, biodiversity hotspots, IUCN red list categories, wildlife sanctuaries, national parks, Ramsar wetlands, UNFCCC, CBD, CITES.",
          conceptExplanation: "Environmental conservation is vital for maintaining ecological balance. International conventions and national legislations provide legal frameworks to mitigate biodiversity loss and global warming.",
          importantFacts: [
            "India has over 80 Ramsar wetland sites, making it one of the largest networks in South Asia.",
            "Project Tiger and Project Elephant have significantly bolstered endangered megafauna populations in India.",
            "India committed to achieving net-zero carbon emissions by 2070 at the UNFCCC COP26 summit in Glasgow."
          ],
          revisionPoints: [
            "Memorize criteria for biodiversity hotspots (endivism and high threat levels).",
            "Distinguish between Wildlife Sanctuaries, National Parks, and Biosphere Reserves.",
            "Track outcomes of recent UNFCCC Conferences of Parties (COPs)."
          ]
        },
        {
          name: "Environmental Pollution, Legislation & Sustainable Energy",
          description: "Air and water pollution, e-waste management, Environment Protection Act, Wildlife Protection Act, Forest Conservation Act, renewable energy transition.",
          conceptExplanation: "Balancing rapid industrialization with environmental sustainability requires stringent pollution control regulations, circular economy principles, and rapid adoption of solar/wind energy.",
          importantFacts: [
            "National Clean Air Programme (NCAP) targets reduction in particulate matter (PM2.5 and PM10) concentrations.",
            "India ranks among the top countries globally in installed renewable energy capacity, led by solar and wind.",
            "The Wildlife Protection Act (1972) was comprehensively amended in 2022 to implement CITES provisions."
          ],
          revisionPoints: [
            "Review key provisions of National Green Tribunal (NGT) Act 2010.",
            "Understand carbon credits, carbon tax, and carbon border adjustment mechanisms (CBAM).",
            "Study biofuel blending targets (e.g., 20% ethanol blending in petrol by 2025)."
          ]
        }
      ]
    },
    {
      paper: "PRELIMS_GS1",
      subject: "General Science",
      topics: [
        {
          name: "Physics, Chemistry & Everyday Science",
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
          ]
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
          ]
        }
      ]
    }
  ];

  for (const item of gs1Data) {
    await UPSCSyllabus.findOneAndUpdate(
      { exam: exam._id, paper: item.paper, subject: item.subject },
      { exam: exam._id, ...item, isActive: true },
      { upsert: true, new: true }
    );
  }

  // Seed sample high-yield Prelims GS Paper I questions (MCQs with 4 options and verified explanations)
  const sampleGS1Questions = [
    {
      questionType: "PYQ",
      examCode: "UPSC_CSE",
      examYear: 2024,
      paperCode: "PRELIMS_GS1",
      subject: "History of India and Indian National Movement",
      chapter: "Modern Indian History",
      topic: "Freedom Struggle",
      questionText: "Consider the following statements regarding the 'Quit India Movement' of 1942:\n1. The resolution was ratified at the All-India Congress Committee meeting in Wardha.\n2. Aruna Asaf Ali hoisted the Indian National flag at the Gowalia Tank maidan in Bombay.\n3. Mahatma Gandhi gave the slogan 'Do or Die' during his speech at Bombay.\nWhich of the statements given above are correct?",
      options: {
        a: "1 and 2 only",
        b: "2 and 3 only",
        c: "1 and 3 only",
        d: "1, 2 and 3"
      },
      correctAnswer: "d",
      explanation: "All statements are correct. The Quit India resolution was drafted by Mahatma Gandhi and passed at the Wardha meeting of AICC in July 1942, later ratified at Gowalia Tank on August 8, 1942. Aruna Asaf Ali famously hoisted the flag, and Gandhi gave the iconic 'Do or Die' call.",
      difficulty: "Medium",
      marks: 2,
      negativeMarks: 0.66,
      source: "UPSC Civil Services Prelims 2024 - GS Paper I",
      isPYQ: true,
      isActive: true
    },
    {
      questionType: "PYQ",
      examCode: "UPSC_CSE",
      examYear: 2023,
      paperCode: "PRELIMS_GS1",
      subject: "Environment and Ecology",
      chapter: "Ecology, Biodiversity, Climate Change & Conventions",
      topic: "Ramsar Wetlands",
      questionText: "Consider the following statements in respect of the International Fund for Agricultural Development (IFAD):\n1. It is a specialized agency of the United Nations.\n2. It is dedicated to eradicating poverty and hunger in rural areas of developing countries.\nWhich of the statements given above is/are correct?",
      options: {
        a: "1 only",
        b: "2 only",
        c: "Both 1 and 2",
        d: "Neither 1 nor 2"
      },
      correctAnswer: "c",
      explanation: "Both statements 1 and 2 are correct. IFAD is an international financial institution and a specialized United Nations agency based in Rome, Italy, focused on rural poverty reduction and food security in developing nations.",
      difficulty: "Medium",
      marks: 2,
      negativeMarks: 0.66,
      source: "UPSC Civil Services Prelims 2023 - GS Paper I",
      isPYQ: true,
      isActive: true
    },
    {
      questionType: "PRACTICE",
      examCode: "UPSC_CSE",
      examYear: 2026,
      paperCode: "PRELIMS_GS1",
      subject: "Indian Polity and Governance",
      chapter: "Constitution, Fundamental Rights, DPSP & Judiciary",
      topic: "Basic Structure Doctrine",
      questionText: "With reference to the 'Basic Structure Doctrine' of the Indian Constitution, consider the following:\n1. It was explicitly codified in the original text of the Constitution adopted in 1950.\n2. It acts as a limitation on the constituent power of Parliament under Article 368.\nWhich of the statements given above is/are correct?",
      options: {
        a: "1 only",
        b: "2 only",
        c: "Both 1 and 2",
        d: "Neither 1 nor 2"
      },
      correctAnswer: "b",
      explanation: "Statement 1 is incorrect because the Basic Structure Doctrine is a judicial innovation propounded by the Supreme Court in the Kesavananda Bharati case (1973), not mentioned in the original text. Statement 2 is correct as it restricts Parliament from altering the core foundational features of the Constitution.",
      difficulty: "Hard",
      marks: 2,
      negativeMarks: 0.66,
      source: "NEETVault UPSC Expert Panel",
      isPYQ: false,
      isActive: true
    }
  ];

  for (const q of sampleGS1Questions) {
    await Question.findOneAndUpdate(
      { questionText: q.questionText, examCode: "UPSC_CSE" },
      { ...q, exam: exam._id },
      { upsert: true, new: true }
    );
  }

  return res.status(200).json(new ApiResponse(200, "Prelims GS Paper I comprehensive syllabus and practice questions seeded successfully.", {
    seededSubjects: gs1Data.length,
    seededQuestions: sampleGS1Questions.length
  }));
});
