import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import UPSCSyllabus from "../models/UPSCSyllabus.model.js";
import Exam from "../models/Exam.model.js";

export const seedMainsGS3Comprehensive = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ code: "UPSC_CSE" });
  if (!exam) {
    return res.status(404).json(new ApiResponse(404, "UPSC Exam not found"));
  }

  const gs3Data = {
    paper: "MAINS_GS3",
    subject: "General Studies Paper III",
    topics: [
      {
        name: "Indian Economy",
        description: "Indian economy and planning, mobilization of resources, growth and development, employment, inclusive growth, budgeting, fiscal/monetary policy, public finance, infrastructure, investment models.",
        conceptExplanation: "The Indian Economy topic covers the structural transformation of the economy since 1991, planning mechanisms, and the role of fiscal and monetary policies in ensuring price stability and growth. It encompasses resource mobilization, public finance, taxation (including GST), and the financial sector's role in inclusive growth.",
        importantFacts: [
          "Fiscal Responsibility and Budget Management (FRBM) Act, 2003",
          "Monetary Policy Committee (MPC) established in 2016",
          "Goods and Services Tax (GST) implemented on July 1, 2017",
          "NITI Aayog replaced the Planning Commission in 2015"
        ],
        revisionPoints: [
          "Distinguish between GDP, GNP, and NNP",
          "Understand the transmission mechanism of monetary policy",
          "Analyze the impact of fiscal deficit on inflation and investment",
          "Evaluate the role of financial inclusion in poverty reduction"
        ],
        order: 1
      },
      {
        name: "Agriculture",
        description: "Major crops, cropping patterns, irrigation, production, storage, marketing, e-technology, subsidies, MSP, PDS, food security, technology missions, animal-rearing, food processing, land reforms.",
        conceptExplanation: "Agriculture is the backbone of the Indian economy, employing a significant portion of the workforce. This topic focuses on cropping patterns, irrigation, agricultural marketing, and the role of technology in enhancing productivity. It also covers food security, subsidies, and the food processing industry.",
        importantFacts: [
          "Minimum Support Price (MSP) is recommended by CACP and announced by CCEA",
          "National Food Security Act (NFSA), 2013",
          "Pradhan Mantri Fasal Bima Yojana (PMFBY) for crop insurance",
          "e-NAM (National Agriculture Market) for unified market"
        ],
        revisionPoints: [
          "Analyze the impact of agricultural subsidies on soil health and water table",
          "Understand the challenges in the Public Distribution System (PDS)",
          "Evaluate the potential of food processing industries in rural employment",
          "Discuss the role of Farmer Producer Organizations (FPOs)"
        ],
        order: 2
      },
      {
        name: "Industry and Infrastructure",
        description: "Liberalization, industrial policy, growth, energy, ports, roads, railways, investment models, PPP, logistics, Make in India.",
        conceptExplanation: "This topic examines the industrial growth trajectory, the impact of liberalization, and the development of critical infrastructure. It covers investment models like Public-Private Partnerships (PPP) and government initiatives like PM Gati Shakti and the National Infrastructure Pipeline (NIP).",
        importantFacts: [
          "National Infrastructure Pipeline (NIP) for 2020-2025",
          "PM Gati Shakti National Master Plan for multi-modal connectivity",
          "Production Linked Incentive (PLI) schemes for manufacturing",
          "MSME definition revised in 2020"
        ],
        revisionPoints: [
          "Analyze the challenges in PPP projects in infrastructure",
          "Evaluate the impact of industrial corridors on regional development",
          "Discuss the role of MSMEs in the 'Make in India' initiative",
          "Understand the importance of logistics in reducing the cost of doing business"
        ],
        order: 3
      },
      {
        name: "Science and Technology",
        description: "Developments, applications, achievements, indigenization, IT, space, AI, robotics, nanotechnology, biotechnology, IPR.",
        conceptExplanation: "Science and Technology covers advancements in various fields and their applications in daily life and national development. It includes space technology (ISRO), IT, AI, biotechnology, and nanotechnology, along with ethical and regulatory concerns and IPR.",
        importantFacts: [
          "ISRO's Chandrayaan and Mangalyaan missions",
          "National AI Strategy by NITI Aayog",
          "Intellectual Property Rights (IPR) Policy, 2016",
          "Semiconductor Mission for indigenization"
        ],
        revisionPoints: [
          "Discuss the ethical concerns in AI and genetic engineering",
          "Analyze the role of space technology in disaster management and agriculture",
          "Understand the importance of IPR in fostering innovation",
          "Evaluate the progress in indigenization of defence technology"
        ],
        order: 4
      },
      {
        name: "Environment and Biodiversity",
        description: "Conservation, pollution, EIA, biodiversity, ecosystems, climate change, global warming, international agreements, forest/wildlife protection, renewable energy.",
        conceptExplanation: "This topic focuses on environmental conservation, biodiversity, and the challenges posed by climate change. It covers environmental impact assessment (EIA), pollution control, sustainable development, and international agreements like the Paris Agreement.",
        importantFacts: [
          "Paris Agreement on Climate Change",
          "National Action Plan on Climate Change (NAPCC)",
          "Environment (Protection) Act, 1986",
          "COP summits and India's Panchamrit goals"
        ],
        revisionPoints: [
          "Distinguish between mitigation and adaptation strategies",
          "Analyze the role of community-based conservation",
          "Understand the importance of EIA in infrastructure projects",
          "Evaluate India's progress in renewable energy targets"
        ],
        order: 5
      },
      {
        name: "Disaster Management",
        description: "Management, risk reduction, preparedness, mitigation, response, recovery, natural/industrial disasters, frameworks, community-based management.",
        conceptExplanation: "Disaster Management covers the institutional framework, risk reduction strategies, and preparedness for natural and man-made disasters. It includes the role of NDMA, NDRF, and international frameworks like the Sendai Framework.",
        importantFacts: [
          "Disaster Management Act, 2005",
          "National Disaster Management Authority (NDMA)",
          "Sendai Framework for Disaster Risk Reduction",
          "National Disaster Response Force (NDRF)"
        ],
        revisionPoints: [
          "Understand the difference between hazard, vulnerability, and disaster",
          "Analyze the role of early warning systems in disaster mitigation",
          "Discuss the importance of community-based disaster management",
          "Evaluate the challenges in urban disaster management"
        ],
        order: 6
      },
      {
        name: "Internal Security",
        description: "Development-extremism linkage, state/non-state actors, challenges, cybersecurity, money laundering, border management, organized crime, terrorism, security forces.",
        conceptExplanation: "Internal Security examines the threats to national security, including terrorism, insurgency, cyber warfare, and organized crime. It covers the role of security forces, intelligence agencies, and the legal framework for maintaining internal security.",
        importantFacts: [
          "Unlawful Activities (Prevention) Act (UAPA)",
          "National Cybersecurity Policy",
          "Prevention of Money Laundering Act (PMLA)",
          "Role of NIA and IB in internal security"
        ],
        revisionPoints: [
          "Analyze the linkage between development and extremism",
          "Discuss the challenges in border management and coastal security",
          "Understand the threat of cyber warfare and social media in security",
          "Evaluate the role of police modernization in internal security"
        ],
        order: 7
      }
    ]
  };

  const existing = await UPSCSyllabus.findOne({ exam: exam._id, paper: "MAINS_GS3" });
  if (existing) {
    existing.topics = gs3Data.topics;
    await existing.save();
  } else {
    await UPSCSyllabus.create({ exam: exam._id, ...gs3Data });
  }

  return res.status(200).json(new ApiResponse(200, "MAINS_GS3 seeded successfully"));
});
