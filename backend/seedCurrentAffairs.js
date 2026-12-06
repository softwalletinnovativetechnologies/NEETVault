import mongoose from "mongoose";
import dotenv from "dotenv";
import CurrentAffairs from "./src/models/CurrentAffairs.model.js";

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault";

const categories = [
  "National Affairs",
  "International Affairs",
  "Indian Polity and Governance",
  "Economy",
  "Environment and Ecology",
  "Science and Technology",
  "International Relations",
  "Government Schemes",
  "Reports and Indices",
  "Supreme Court Judgments",
  "Social Issues",
  "Agriculture",
  "Internal Security",
  "Defence",
  "Important Appointments",
  "Awards and Honours",
  "Editorial Analysis"
];

const generateArticles = () => {
  const articles = [];
  const baseDate = new Date("2026-06-01T09:00:00.000Z");

  categories.forEach((cat, catIdx) => {
    for (let i = 1; i <= 10; i++) {
      const articleNum = catIdx * 10 + i;
      const title = getTitle(cat, i);
      const slug = slugify(title) + `-${i}`;
      const date = new Date(baseDate.getTime() + (articleNum * 12 * 3600 * 1000));
      const monthYear = "2026-06";
      const isEditorial = (cat === "Editorial Analysis") || (i === 10 && cat !== "Editorial Analysis");

      let editorialDetails = {
        background: "",
        keyArguments: [],
        challenges: [],
        governmentPerspective: "",
        wayForward: "",
        practiceQuestions: []
      };

      if (isEditorial) {
        editorialDetails = {
          background: `Comprehensive background context on ${cat} regarding recent national and international policy shifts.`,
          keyArguments: [
            `First major analytical dimension surrounding ${title}.`,
            `Second structural challenge affecting stakeholder implementation.`,
            `Third economic and social implication for UPSC aspirants.`
          ],
          challenges: [
            `Regulatory friction and implementation bottlenecks at grassroots levels.`,
            `Resource allocation disparities and capacity constraints.`
          ],
          governmentPerspective: `The Union Government emphasizes robust institutional mechanisms, transparency, and inclusive growth frameworks.`,
          wayForward: `Strengthening cooperative federalism, leveraging digital governance, and ensuring continuous stakeholder consultation.`,
          practiceQuestions: [
            `Examine the critical dimensions of ${title} and its long-term implications for Indian governance.`,
            `Discuss the major hurdles in implementing policy reforms related to ${cat}.`
          ]
        };
      }

      articles.push({
        title,
        slug,
        date,
        category: cat,
        summary: `Comprehensive UPSC study resource examining ${title} with detailed policy analysis, preliminary facts, and mains evaluation parameters.`,
        detailedExplanation: `Detailed academic exploration of ${title}. This resource covers historical context, institutional frameworks, statistical parameters, and multi-faceted policy implications essential for UPSC Civil Services Examination (Prelims and Mains).`,
        upscRelevance: `Highly relevant for UPSC Civil Services Examination under ${getGsPaper(cat)}.`,
        prelimsFacts: [
          `Key Fact 1: Statutory or constitutional basis of ${cat} initiative.`,
          `Key Fact 2: Nodal ministry, implementation agency, or relevant international convention.`,
          `Key Fact 3: Quantitative targets, timelines, or landmark judicial precedents.`
        ],
        mainsAnalysis: `Critical analysis of the multidimensional challenges, economic viability, and strategic significance of ${title} in contemporary policy making.`,
        relevantGsPaper: getGsPaper(cat),
        keywords: [cat, "UPSC CSE", "Current Affairs", `Topic ${i}`, "Policy Analysis"],
        sourceName: "PIB / The Hindu / PRS Legislative Research",
        sourceUrl: `https://www.pib.gov.in/PressReleasePage.aspx?PRID=UPSC${articleNum}`,
        isEditorial,
        editorialDetails,
        monthYear,
        isActive: true
      });
    }
  });

  return articles;
};

function getTitle(cat, i) {
  const titles = {
    "National Affairs": [
      "National Logistics Policy: Reducing Transit Costs and Enhancing Supply Chain Efficiency",
      "One Nation, One Election: Feasibility, Constitutional Amendments, and Electoral Reforms",
      "National Quantum Mission: Boosting Deep-Tech R&D and Strategic Capabilities",
      "National Education Policy (NEP) 2020: Implementation Milestones and Higher Education Transformation",
      "National Geospatial Policy: Unlocking Economic Value through Location-Based Data",
      "National Infrastructure Pipeline (NIP): Project Financing and Execution Bottlenecks",
      "National Green Hydrogen Mission: Electrolyzer Manufacturing and Export Hub Strategy",
      "National Urban Livelihoods Mission: Street Vendor Digital Integration and Financial Inclusion",
      "National Data Governance Policy: Non-Personal Data Sharing and Privacy Safeguards",
      "National Electoral Rolls Purification and EPIC Aadhaar Linking Progress"
    ],
    "International Affairs": [
      "Global Alliance for Clean Energy Transitions: Multilateral Cooperation Frameworks",
      "UN Framework Convention on Climate Change: Key Outcomes of Global Climate Summits",
      "Global Supply Chain Diversification: Geopolitical Realignment and Indo-Pacific Security",
      "International Solar Alliance: Expanding Solar Grids Across the Global South",
      "Global Cybersecurity Governance: Transnational Treaties and Data Sovereignty Norms",
      "Global Biofuel Alliance: Promoting Sustainable Bioenergy Standards Worldwide",
      "International Migration and Refugee Protection Pacts: Geopolitical Challenges",
      "Global Debt Vulnerabilities in Low-Income Countries: IMF and World Bank Interventions",
      "Global Digital Compact: UN Framework for Inclusive and Secure Digital Futures",
      "International Treaty on High Seas Biodiversity Conservation (BBNJ)"
    ],
    "Indian Polity and Governance": [
      "Judicial Appointments and the Collegium System: Debates on Transparency and Independence",
      "Anti-Defection Law (Tenth Schedule): Loopholes, Judicial Interpretations, and Reform Proposals",
      "Cooperative Federalism vs. Fiscal Federalism: Tensions in Center-State Financial Relations",
      "Electoral Bonds Verdict and Political Funding Transparency in Indian Democracy",
      "Local Self-Government (73rd and 74th Amendments): Devolution of Funds, Functions, and Functionaries",
      "Governor vs. State Legislature: Deadlocks in Bill Assent and Constitutional Conventions",
      "All India Judicial Service: Arguments For and Against Integrated Judicial Recruitment",
      "Simultaneous Elections Debate: Law Commission Recommendations and Practical Hurdles",
      "Right to Information (RTI) Act Amendments: Institutional Autonomy and Transparency Impact",
      "Parliamentary Privileges vs. Fundamental Rights: Recent Judicial Pronouncements"
    ],
    "Economy": [
      "RBI Monetary Policy Committee: Inflation Targeting, Repo Rates, and Liquidity Management",
      "Central Bank Digital Currency (CBDC) - E-Rupee: Progress and Retail Adoption Analysis",
      "Direct Tax vs. Indirect Tax Reforms: GST Rationalization and Tax-to-GDP Ratio Growth",
      "Non-Performing Assets (NPAs) and Asset Reconstruction Companies in Indian Banking",
      "Insolvency and Bankruptcy Code (IBC): Resolution Timelines and Creditor Recovery Rates",
      "India's Export Performance in Services and Manufacturing amid Global Headwinds",
      "Venture Capital and Startup Funding Winters: Angel Tax Abolition and Ecosystem Resilience",
      "Universal Basic Income (UBI) vs. Targeted Direct Benefit Transfers: Economic Efficiency",
      "Free Trade Agreements (FTAs): India-UK and India-EU Negotiations and Trade Balances",
      "Agricultural Subsidies and WTO Norms: Public Stockholding and Peace Clause Debates"
    ],
    "Environment and Ecology": [
      "National Action Plan on Climate Change (NAPCC): Missions and Renewable Energy Targets",
      "Project Tiger and Project Cheetah: Wildlife Conservation Successes and Habitat Challenges",
      "Wetlands Conservation: Ramsar Convention Sites Management and Ecosystem Services",
      "Plastic Waste Management Rules: Extended Producer Responsibility (EPR) Framework",
      "Green Hydrogen Mission: Production Incentives and Decarbonization of Heavy Industries",
      "Forest Conservation (Amendment) Act: Ecological Implications and Reserved Forest Status",
      "Deep Ocean Mission: Marine Mineral Exploration and Environmental Safeguards",
      "Air Quality Management Commission (CAQM): Stubborn Stubble Burning and NCR Pollution",
      "Coral Reef Bleaching and Marine Protected Areas Management in Indian Ocean",
      "Biological Diversity Amendment Act: Access and Benefit-Sharing Mechanisms"
    ],
    "Science and Technology": [
      "ISRO's Gaganyaan Mission: Human Spaceflight Preparation and Life Support Systems",
      "Artificial Intelligence Safety Summit and National AI Governance Framework",
      "CRISPR Gene Editing Technology: Ethical Regulations and Agricultural Applications",
      "Semiconductor Mission: Fab Ecosystem Development and Global Supply Chain Integration",
      "5G and 6G Telecom Spectrum Allocation: Indigenous Tech Development and Standards",
      "Quantum Computing Breakthroughs: National Supercomputing Mission Deployments",
      "Space Sector Privatization: IN-SPACe Reforms and Commercial Satellite Launch Growth",
      "Biotechnology Regulatory Authority and Genetically Modified Crops Trials",
      "Cyber Threat Intelligence and National Critical Information Infrastructure Protection",
      "Nanotechnology Applications in Targeted Drug Delivery and Water Purification"
    ],
    "International Relations": [
      "India-US Comprehensive Global Strategic Partnership: Defense and Technology Cooperation",
      "QUAD Alliance (India, US, Japan, Australia): Indo-Pacific Security and Maritime Domain Awareness",
      "India-Middle East-Europe Economic Corridor (IMEC): Strategic Geoeconomic Significance",
      "Shanghai Cooperation Organisation (SCO): Regional Security, Counter-Terrorism, and Connectivity",
      "India's Neighborhood First Policy: Maritime Aid and Economic Assistance in South Asia",
      "India-Africa Forum Summit: Economic Partnership and Capacity Building Initiatives",
      "BRICS Expansion and Multilateral Currency Settlement Frameworks",
      "India-ASEAN Maritime Exercise and Free Trade Agreement Review",
      "Chabahar Port Development and International North-South Transport Corridor (INSTC)",
      "Indo-Pacific Oceans Initiative (IPOI): Maritime Security and Ecological Pillars"
    ],
    "Government Schemes": [
      "PM-KISAN Scheme: Direct Benefit Transfer and Agricultural Income Support Impact",
      "Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (AB-PMJAY): Universal Healthcare Coverage",
      "Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA): Wage Dynamics and Rural Demand",
      "PLI Scheme (Production Linked Incentive): Manufacturing Boost Across Key Sectors",
      "Jal Jeevan Mission: Har Ghar Jal - Rural Drinking Water Infrastructure Progress",
      "PM Awas Yojana (Urban and Rural): Housing for All Milestones and Beneficiary Selection",
      "Pradhan Mantri Fasal Bima Yojana (PMFBY): Premium Subsidy and Claim Settlement Efficiency",
      "Digital India Land Records Modernization Programme (DILRMP): Transparency in Titles",
      "PM Ujjwala Yojana: LPG Cylinder Adoption, Refill Rates, and Health Benefits",
      "Swachh Bharat Mission Grameen Phase II: ODF Plus Sustainability and Solid Waste Management"
    ],
    "Reports and Indices": [
      "Human Development Report (UNDP): India's Rank, Inequality Adjusted HDI, and Policy Takeaways",
      "Global Hunger Index vs. National Family Health Survey (NFHS): Methodological Debates",
      "Ease of Doing Business and Logistics Ease Across States (LEADS Report)",
      "Global Innovation Index (WIPO): India's R&D Expenditure and Startup Ecosystem Growth",
      "Periodic Labour Force Survey (PLFS): Unemployment Rates and Female Labor Force Participation",
      "Multidimensional Poverty Index (NITI Aayog): Declining Poverty Rates and Multidimensional Deprivations",
      "State of India's Environment Report: Climate Extremes and Biodiversity Loss",
      "Corruption Perceptions Index (Transparency International): Institutional Integrity Rankings",
      "World Press Freedom Index (Reporters Without Borders): Methodology and Indian Context",
      "Global Gender Gap Report (WEF): Economic Participation and Political Empowerment of Women"
    ],
    "Supreme Court Judgments": [
      "Right to Privacy (Puttaswamy Judgment): Digital Surveillance and Data Protection Standards",
      "Same-Sex Marriage Verdict: Constitutional Rights, Legislative Domain, and Social Acceptance",
      "Electoral Bonds Scheme Judgment: Transparency in Political Funding and Voter Information",
      "Sabarimala Temple Entry and Religious Freedom: Essential Religious Practices Test",
      "Article 370 Abrogation Verdict: Constitutional Validity and Federal Integration of J&K",
      "Sub-classification of Scheduled Castes (SC) Verdict: Social Justice and Equality Principles",
      "Freebies and Public Funds Distribution Judgment: Judicial Limits on Populist Measures",
      "Bull taming (Jallikattu) and Animal Welfare Constitutional Bench Verdict",
      "Chief Election Commissioner Appointment Panel Supreme Court Ruling",
      "Right to Health and State Obligations under Article 21 Landmark Rulings"
    ],
    "Social Issues": [
      "Child Malnutrition and Stunting in India: POSHAN Abhiyaan and Inter-Sectoral Convergence",
      "Women Empowerment and Reservation: Nari Shakti Vandan Adhiniyam Implementation",
      "Universal Social Security for Gig and Platform Workers: Challenges and Welfare Schemes",
      "Quality of School Education: National Achievement Survey and Foundational Literacy",
      "Elderly Care and Geriatric Population Management in Aging Indian Society",
      "Caste Census Debates: Social Stratification, Affirmative Action, and Policy Formulation",
      "Mental Health Infrastructure: National Tele-Mental Health Programme (Tele-MANAS)",
      "Tribal Welfare and Particularly Vulnerable Tribal Groups (PVTGs) Development Mission",
      "Urban Homelessness and Shelter Management under Deendayal Antyodaya Yojana",
      "Disability Rights and Accessible Infrastructure under Accessible India Campaign"
    ],
    "Agriculture": [
      "Minimum Support Price (MSP) Legalization Debate: Cost Calculation Formulas (A2+FL vs. C2)",
      "Crop Diversification and Climate-Resilient Agriculture: Millets Promotion (Shri Anna)",
      "Digital Agriculture Mission: AgriStack, Soil Health Cards, and Farmer Registry",
      "Agricultural Credit and Institutional Financing for Small and Marginal Farmers",
      "Post-Harvest Infrastructure: Agriculture Infrastructure Fund (AIF) and Cold Chain Logistics",
      "Nano Urea and Nano DAP: Fertilizer Subsidy Rationalization and Soil Health Impact",
      "Contract Farming and Farmer Producer Organisations (FPOs) Scaling Strategies",
      "Precision Agriculture and Drone Technology Adoption in Indian Farming",
      "Livestock Sector Growth: Foot and Mouth Disease Control and Dairy Cooperatives",
      "Groundwater Depletion in Agriculture: Micro-Irrigation and PM Krishi Sinchayee Yojana"
    ],
    "Internal Security": [
      "Cross-Border Terrorism and Coastal Security Architecture Enhancement",
      "Left-Wing Extremism (LWE): Operational Gains, Security Vacuum Closure, and Development",
      "Cybersecurity Threats: Ransomware Attacks, Critical Infrastructure Protection, and CERT-In",
      "North-East Insurgency: Peace Accords, AFSPA Rationalization, and Integration",
      "Money Laundering and PMLA Framework: Financial Intelligence Unit and Terror Financing",
      "Border Fencing and Smart Surveillance Systems along International Borders",
      "Radicalization and Social Media Monitoring by Counter-Terrorism Agencies",
      "Narcotics Trafficking via Maritime Routes and Narco-Terrorism Nexus",
      "Prison Reforms and Overcrowding in Indian Correctional Facilities",
      "Internal Security Challenges in Urban Areas: Crowd Management and Disaster Preparedness"
    ],
    "Defence": [
      "Atmanirbhar Bharat in Defence: Indigenous Weapon Systems and Defense Exports Growth",
      "Theaterisation of Armed Forces: Joint Commands and Strategic Integration Challenges",
      "Indo-Pacific Naval Exercises (MALABAR, MILAN): Interoperability and Deterrence",
      "Agnipath Scheme: Military Recruitment, Tour of Duty, and Veteran Reskilling",
      "Hypersonic Missile Technology and Strategic Deterrence Capabilities in South Asia",
      "Defense Acquisition Procedure (DAP) Reforms and Private Sector Participation",
      "Strategic Nuclear Triad Modernization and No-First-Use Doctrine",
      "Unmanned Aerial Vehicles (UAVs) and Swarm Drone Warfare Integration",
      "Border Roads Infrastructure Development in High-Altitude Himalayan Sectors",
      "Defense Space Agency and Cyber Agency Operational Readiness"
    ],
    "Important Appointments": [
      "Appointment of Chief Election Commissioner and Election Commissioners: Statutory Framework",
      "Chairperson and Members of the 16th Finance Commission: Terms of Reference",
      "Chief Justice of India and Supreme Court Judges Appointment Process Review",
      "Cabinet Secretary and Principal Scientific Advisor: Key Administrative Roles",
      "Chairpersons of Key Regulatory Bodies (SEBI, TRAI, CCI, RBI Deputy Governors)",
      "Central Vigilance Commissioner and Comptroller and Auditor General Mandates",
      "Union Public Service Commission (UPSC) Chairman and Member Appointments",
      "Chief of Defence Staff and Service Chiefs Strategic Leadership Roles",
      "Attorney General of India and Solicitor General Representation Duties",
      "Governors and Lieutenant Governors Appointments in States and Union Territories"
    ],
    "Awards and Honours": [
      "Bharat Ratna and Padma Awards: Selection Criteria, National Recognition, and Eminence",
      "Gallantry Awards (Param Vir Chakra, Kirti Chakra): Honoring Armed Forces Valor",
      "Sahitya Akademi Awards and Jnanpith Award: Celebrating Indian Literature and Languages",
      "National Film Awards: Recognizing Excellence in Cinema and Regional Art Forms",
      "Global Environmental Awards (Champions of the Earth, Gandhi Peace Prize): Sustainability Honors",
      "Sangeet Natak Akademi and Lalit Kala Akademi Fellowships",
      "National Sports Awards (Major Dhyan Chand Khel Ratna, Arjuna Awards) Selection",
      "Pradhan Mantri Rashtriya Bal Puraskar: Honoring Exceptional Young Achievers",
      "Padma Bhushan and Padma Shri Recipients in Grassroots Social Service",
      "International Scientific Prizes and Fellowships Awarded to Indian Researchers"
    ],
    "Editorial Analysis": [
      "Navigating the Global Economic Fragmentation: India's Strategic Autonomy in Multipolar World",
      "Addressing the Structural Unemployment and Skilling Deficit in India's Demographic Dividend",
      "Balancing Renewable Energy Transition with Coal Dependency and Energy Security",
      "Strengthening Local Governance and Urban Planning Amid Rapid Climate Urbanization",
      "The Future of Federalism in India: Financial Devolution, Governor Roles, and Cooperation",
      "Reforming Higher Education Quality and Research Output for Knowledge Economy",
      "Tackling Agrarian Distress through Diversification, Value Addition, and Climate Resilience",
      "Ensuring Data Privacy and Cybersecurity without Stifling Innovation in Digital Ecosystem",
      "Ethical Dimensions of Artificial Intelligence in Public Governance and Judicial Delivery",
      "Strengthening Multilateralism and Rules-Based International Order in Turbulent Times"
    ]
  };

  return titles[cat][i - 1] || `${cat} Comprehensive UPSC Study Guide ${i}`;
}

function getGsPaper(cat) {
  const map = {
    "National Affairs": "GS Paper II",
    "International Affairs": "GS Paper II",
    "Indian Polity and Governance": "GS Paper II",
    "Economy": "GS Paper III",
    "Environment and Ecology": "GS Paper III",
    "Science and Technology": "GS Paper III",
    "International Relations": "GS Paper II",
    "Government Schemes": "GS Paper II",
    "Reports and Indices": "GS Paper III",
    "Supreme Court Judgments": "GS Paper II",
    "Social Issues": "GS Paper I",
    "Agriculture": "GS Paper III",
    "Internal Security": "GS Paper III",
    "Defence": "GS Paper III",
    "Important Appointments": "GS Paper II",
    "Awards and Honours": "GS Paper I",
    "Editorial Analysis": "Multiple GS Papers"
  };
  return map[cat] || "GS Paper II";
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB for Current Affairs Seeding...");

    const articles = generateArticles();
    console.log(`Generated ${articles.length} articles across 17 categories.`);

    let upsertedCount = 0;
    for (const art of articles) {
      await CurrentAffairs.findOneAndUpdate(
        { slug: art.slug },
        art,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      upsertedCount++;
    }

    console.log(`Successfully upserted ${upsertedCount} Current Affairs articles idempotently.`);

    const totalCount = await CurrentAffairs.countDocuments();
    const categoryCounts = await CurrentAffairs.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    console.log("=== VERIFICATION REPORT ===");
    console.log("Total Articles in DB:", totalCount);
    console.log("Category breakdown:");
    categoryCounts.forEach(c => {
      console.log(`- ${c._id}: ${c.count} articles`);
    });

    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding current affairs:", error);
    process.exit(1);
  }
};

seedDatabase();
