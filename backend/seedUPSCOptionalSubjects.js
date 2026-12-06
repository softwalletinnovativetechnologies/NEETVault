import mongoose from "mongoose";
import dotenv from "dotenv";
import UPSCOptionalSubject from "./src/models/UPSCOptionalSubject.model.js";

dotenv.config({ path: "./.env" });

const officialOptionalSubjects = [
  {
    name: "Public Administration",
    paperI: "Administrative Theory - Introduction, Administrative Thought, Administrative Behaviour, Organisations, Accountability and Control, Administrative Law, Comparative Public Administration, Development Dynamics, Personnel Administration, Public Policy, Financial Administration.",
    paperII: "Indian Administration - Evolution of Indian Administration, Philosophical and Constitutional framework of Government, Public Sector Undertakings, Union Government and Administration, State Government and Administration, District Administration, Civil Services, Financial Management, Administrative Reforms since Independence.",
    syllabus: [
      {
        paper: "PAPER_I",
        topics: [
          { name: "Administrative Theory", description: "Meaning, scope and significance of Public Administration; Woodrow Wilson's vision, Classical Theory, Bureaucratic Theory, Human Relations Theory, Systems Theory, Ecological Theory.", order: 1 },
          { name: "Administrative Thought", description: "Taylor and Scientific Management, Fayol, Weber, Chester Barnard, Elton Mayo, Herbert Simon, Chris Argyris, Abraham Maslow, Frederick Herzberg.", order: 2 },
          { name: "Administrative Behaviour", description: "Process and techniques of decision-making; Communication; Morale; Motivation Theories; Leadership Theories.", order: 3 },
          { name: "Accountability and Control", description: "Concepts of accountability and control; Legislative, Executive and Judicial control; Citizen and Administration; Role of media, interest groups, voluntary organizations.", order: 4 },
          { name: "Administrative Law", description: "Meaning, scope and significance; Dicey on Administrative law, Delegated legislation, Administrative tribunals.", order: 5 },
          { name: "Comparative Public Administration", description: "Historical and sociological factors influencing administrative systems; Riggsian models and their critique.", order: 6 },
          { name: "Development Dynamics", description: "Concept of development; Changing profile of development administration; Bureaucracy and development; Impact of liberalisation on administration.", order: 7 },
          { name: "Personnel Administration", description: "Importance of human resource development; Recruitment, training, career advancement, performance appraisal, conduct and discipline.", order: 8 },
          { name: "Public Policy", description: "Models of policy-making and their critique; Processes of policy formulation, implementation and evaluation.", order: 9 },
          { name: "Financial Administration", description: "Monetary and fiscal policies; Public borrowing and public debt; Budgets - types and preparation; Parliamentary control of public expenditure.", order: 10 }
        ]
      },
      {
        paper: "PAPER_II",
        topics: [
          { name: "Evolution of Indian Administration", description: "Kautilya's Arthashastra; Mughal administration; Legacy of British rule in administration.", order: 1 },
          { name: "Philosophical and Constitutional Framework", description: "Salient features and values; Constitutionalism; Political culture; Bureaucracy and democracy.", order: 2 },
          { name: "Public Sector Undertakings", description: "Public sector in modern India; Forms of Public Sector Undertakings; Problems of autonomy, accountability and control.", order: 3 },
          { name: "Union Government and Administration", description: "Executive, Parliament, Judiciary - structure, functions and work processes; Cabinet Secretariat; Prime Minister's Office; Central Secretariat.", order: 4 },
          { name: "State Government and Administration", description: "Union-State relations; Governor, Chief Minister, Council of Ministers, Chief Secretary, State Secretariat.", order: 5 },
          { name: "District Administration since Independence", description: "Changing role of the District Collector; District administration and local government ( पंचायती राज and Urban Local Governments).", order: 6 },
          { name: "Civil Services in India", description: "Constitutional position; Structure, recruitment, training and capacity building (Mission Karmayogi); Code of conduct and discipline; Good governance initiatives.", order: 7 },
          { name: "Financial Management", description: "Budget as a political instrument; Parliamentary control of public expenditure; Role of Comptroller and Auditor General of India (CAG); Finance Commission.", order: 8 },
          { name: "Administrative Reforms since Independence", description: "Major committees and commissions; Problems of implementation; Right to Information (RTI); Citizen Charters; E-governance.", order: 9 }
        ]
      }
    ],
    isActive: true
  },
  {
    name: "Political Science and International Relations",
    paperI: "Political Theory and Indian Politics - Political Theory, Western Political Thought, Indian Political Thought, Indian Nationalism, Making of the Indian Constitution, Organs of the Union Government, Grassroots Democracy, Statutory Institutions.",
    paperII: "Comparative Politics and International Relations - Comparative Politics, State in Comparative Perspective, Politics of Representation and Participation, Globalisation, Approaches to International Relations, Key concepts in international relations, Changing global order, India and the World.",
    syllabus: [
      {
        paper: "PAPER_I",
        topics: [
          { name: "Political Theory and Thought", description: "Political theory: meaning and approaches; Theories of state; Justice, Equality, Rights, Democracy, Concept of power, hegemony, ideology and legitimacy.", order: 1 },
          { name: "Western Political Thought", description: "Plato, Aristotle, Machiavelli, Hobbes, Locke, Mill, Marx, Gramsci, Hannah Arendt.", order: 2 },
          { name: "Indian Political Thought", description: "Dharamshastra, Arthashastra and Buddhist traditions; Syed Ahmed Khan, Sri Aurobindo, M.K. Gandhi, B.R. Ambedkar, M.N. Roy.", order: 3 },
          { name: "Indian Nationalism", description: "Political strategies of India's freedom struggle; Constitutionalism to mass Satyagraha, Non-cooperation, Civil disobedience, Quit India, Militant national movements, Trade union and peasant movements.", order: 4 },
          { name: "Making of the Indian Constitution", description: "Legacy of the British rule; Salient features of the Indian Constitution.", order: 5 },
          { name: "Organs of the Union Government", description: "Executive, Parliament, Supreme Court, Judicial review, Judicial activism, Public Interest Litigation.", order: 6 },
          { name: "Grassroots Democracy", description: "Panchayati Raj and Municipal Government; Significance of 73rd and 74th Amendments; Grassroot movements.", order: 7 }
        ]
      },
      {
        paper: "PAPER_II",
        topics: [
          { name: "Comparative Politics and International Relations", description: "Comparative politics: nature and major approaches; Political economy and political sociology perspectives; Limitations of the comparative method.", order: 1 },
          { name: "Globalisation", description: "Responses from developed and developing societies; International political economy: IMF, World Bank, WTO, G-20.", order: 2 },
          { name: "Approaches to International Relations", description: "Realism, Liberalism, Marxism, Constructivism, Feminist and Post-colonial approaches.", order: 3 },
          { name: "Key Concepts in International Relations", description: "National interest, Security, Power, Balance of power, Transnational actors, Global commons.", order: 4 },
          { name: "The Changing Global Order", description: "Rise of superpowers, Non-Aligned Movement, Collapse of the Soviet Union, Unipolar and multipolar world, Regional organisations (ASEAN, EU, SAARC, BRICS).", order: 5 },
          { name: "India and the World", description: "Indian foreign policy: determinants, institutions of policy-making; Continuity and change; Non-alignment to multi-alignment; India's relations with USA, Russia, China, Neighbourhood policy, Indo-Pacific.", order: 6 }
        ]
      }
    ],
    isActive: true
  },
  {
    name: "Geography",
    paperI: "Principles of Geography - Physical Geography (Geomorphology, Climatology, Oceanography, Biogeography, Environmental Geography), Human Geography (Perspectives, Economic Geography, Population and Settlement Geography, Regional Planning, Models and Theories in Geography).",
    paperII: "Geography of India - Physical Setting, Resources, Agriculture, Industry, Transport, Communication and Trade, Cultural Setting, Settlements, Regional Development and Planning, Contemporary Issues.",
    syllabus: [
      {
        paper: "PAPER_I",
        topics: [
          { name: "Geomorphology", description: "Factors controlling landform development; Endogenous and exogenous forces; Plate tectonics; Concepts of geomorphic cycles and landscape development.", order: 1 },
          { name: "Climatology", description: "Temperature and pressure belts of the world; Heat budget of the earth; Atmospheric circulation; Monsoons and jet streams; Air masses and fronts; Tropical and temperate cyclones; Koppen, Thornthwaite and Trewartha classification of world climates.", order: 2 },
          { name: "Oceanography", description: "Bottom topography of the Atlantic, Indian and Pacific Oceans; Temperature and salinity of the oceans; Ocean deposits; Ocean currents; Waves and tides; Marine resources: biotic, mineral and energy resources; Coral reefs.", order: 3 },
          { name: "Biogeography", description: "Genesis of soils; Classification and distribution of soils; Ecosystems - human impact on ecosystems; Deforestation, watershed management; Biomes and biodiversity.", order: 4 },
          { name: "Environmental Geography", description: "Principle of ecology; Human-ecological adaptations; Environmental degradation, management and conservation; Environmental policies and global climate change treaties.", order: 5 },
          { name: "Human Geography", description: "Perspectives in human geography; Growth and distribution of world population; Demographic attributes; Settlement types and patterns; Concepts of central place theories.", order: 6 },
          { name: "Economic Geography", description: "World economic development: measurement and problems; World agriculture and industrial typologies; Weber's theory of industrial location; Global energy crisis and alternate energy.", order: 7 }
        ]
      },
      {
        paper: "PAPER_II",
        topics: [
          { name: "Physical Setting of India", description: "Space relationship of India with neighboring countries; Structure and relief; Drainage system and watersheds; Physiographic regions; Mechanism of Indian monsoon and rainfall distribution; Tropical cyclones and western disturbances; Floods and droughts.", order: 1 },
          { name: "Resources of India", description: "Land, surface and groundwater, energy, minerals, biotic and marine resources; Forest and wildlife resources and their conservation; Energy crisis.", order: 2 },
          { name: "Agriculture of India", description: "Infrastructure: irrigation, power, fertilizers; Seed, credit, institutional factors; Agro-climatic zones; Green revolution, gene revolution, food security.", order: 3 },
          { name: "Industry of India", description: "Evolution of industries; Locational factors of major industries: iron and steel, cement, cotton textile, fertilizer, paper, pharmaceutical, agro-based, cottage industries; Industrial regions.", order: 4 },
          { name: "Transport, Communication and Trade", description: "Road, rail, waterway, airway and pipeline networks; Inter-regional trade; International trade and major ports; Export processing zones.", order: 5 },
          { name: "Cultural Setting and Settlements", description: "Historical perspective on Indian society; Racial, linguistic and ethnic diversities; Rural and urban settlements: morphology, problems of urbanisation, smart cities.", order: 6 },
          { name: "Regional Development and Planning", description: "Experience of regional planning in India; Five Year Plans; Integrated rural development programmes; Backward areas, desert, drought-prone, hill and tribal area development.", order: 7 }
        ]
      }
    ],
    isActive: true
  },
  {
    name: "History",
    paperI: "Ancient and Medieval India - Sources, Pre-history and Proto-history, Indus Valley Civilization, Megalithic Cultures, Vedic Period, Period of Mahajanapadas, Mauryan Empire, Post-Mauryan Period, Early State and Society in South India, Guptas, Vakatakas and Harshavardhana, Pallavas, Chalukyas and Cholas, Early Medieval India, Cultural Trends, 13th and 14th Centuries, 15th and early 16th Century Political and Cultural Developments, Mughal Empire, Economy and Society in the 16th and 17th Centuries, Cultural life in the Mughal period, The Maratha Empire.",
    paperII: "Modern India and World History - European penetration into India, British expansion, Economic impact of British colonial rule, Social and cultural awakenings, Indian freedom struggle, Post-independence consolidation, World History: Enlightenment and Modern ideas, Industrial Revolution, World Wars, Cold War, Decolonisation.",
    syllabus: [
      {
        paper: "PAPER_I",
        topics: [
          { name: "Ancient India Sources & Pre-history", description: "Archaeological sources; Literary sources; Paleolithic, Mesolithic and Neolithic cultures; Indus Valley Civilization: origin, extent, architectural features, trade, decline.", order: 1 },
          { name: "Vedic and Mauryan Periods", description: "Rig Vedic and Later Vedic periods; Rise of Mahajanapadas; Mauryan Empire: administration, Ashoka's Dhamma, edicts; Post-Mauryan period: Indo-Greeks, Shungas, Satavahanas, Kushanas, Gandhara and Mathura schools of art.", order: 2 },
          { name: "Gupta and Post-Gupta Periods", description: "Gupta empire and its contemporaries; Harshavardhana; Pallavas, Chalukyas and Cholas: administration, art and architecture, overseas trade; Tripartite struggle.", order: 3 },
          { name: "Delhi Sultanate and Mughal Empire", description: "Foundation of Delhi Sultanate; Khilji and Tughlaq dynasties; Bhakti and Sufi movements; Mughal Empire under Babur, Akbar, Shah Jahan, Aurangzeb; Mansabdari and Jagirdari systems; Art, architecture and painting in Mughal era.", order: 4 }
        ]
      },
      {
        paper: "PAPER_II",
        topics: [
          { name: "European Penetration and British Expansion", description: "European trading companies in India; Carnatic wars, Plassey and Buxar; British conquest of Bengal, Mysore, Marathas, Punjab; Subsidiary Alliance and Doctrine of Lapse.", order: 1 },
          { name: "Economic and Social Impact of British Rule", description: "Deindustrialization; Land revenue systems: Permanent Settlement, Ryotwari, Mahalwari; Commercialization of agriculture; Famines; Socio-religious reform movements: Raja Ram Mohan Roy, Jyotirao Phule, Swami Vivekananda, Ishwar Chandra Vidyasagar.", order: 2 },
          { name: "Indian Freedom Struggle", description: "Revolt of 1857; Rise of nationalism and establishment of Indian National Congress; Moderate and Extremist phases; Partition of Bengal; Home Rule movement; Gandhian era: Non-Cooperation, Civil Disobedience, Quit India movement; Subhash Chandra Bose and INA; Partition and Independence.", order: 3 },
          { name: "World History", description: "Enlightenment and Modern ideas; American Revolution; French Revolution; Industrial Revolution; Rise of Socialism and Marxism; First and Second World Wars; Russian Revolution; Rise of Fascism and Nazism; Cold War and Non-Aligned Movement; Decolonisation and breakup of Soviet Union.", order: 4 }
        ]
      }
    ],
    isActive: true
  },
  {
    name: "Sociology",
    paperI: "Sociological Thinkers and Methods - Sociology as a Science, Research Methods and Analysis, Sociological Thinkers (Karl Marx, Emile Durkheim, Max Weber, Talcott Parsons, Robert K. Merton, George Herbert Mead, Alfred Schutz), Stratification and Mobility, Work and Economic Life, Politics and Society, Religion and Society, Systems of Kinship, Social Change in Modern Society.",
    paperII: "Indian Society: Structure and Change - Introducing Indian Society, Social Stratification, Social Changes in India, Rural and Agrarian Transformation, Industrialisation and Urbanisation, Politics and Society, Social Movements, Population Dynamics, Challenges of Social Transformation.",
    syllabus: [
      {
        paper: "PAPER_I",
        topics: [
          { name: "Sociological Thinkers", description: "Karl Marx (Historical materialism, alienation, class struggle); Emile Durkheim (Division of labour, social fact, suicide, religion); Max Weber (Social action, ideal types, authority, protestant ethic and spirit of capitalism); Talcott Parsons (Social system, pattern variables); Robert K. Merton (Manifest and latent functions, reference groups); Mead (Self and identity).", order: 1 },
          { name: "Sociology as Science and Research Methods", description: "Science, scientific method and positivism; Fact, value and objectivity; Non-positivist methodologies; Qualitative and quantitative methods; Sampling, hypothesis, interview and questionnaire.", order: 2 },
          { name: "Stratification and Mobility", description: "Concepts - equality, inequality, hierarchy, exclusion, poverty and deprivation; Social stratification: structural functionalist, Marxist and Weberian approaches; Social mobility - open and closed systems, types of mobility.", order: 3 },
          { name: "Work and Economic Life", description: "Social organisation of work in different types of society; Formal and informal organisation of work; Labour and society.", order: 4 },
          { name: "Religion and Society", description: "Sociological theories of religion; Types of religious practices: animism, monism, pluralism, sects, cults; Religion in modern society: secularisation and religious revivalism.", order: 5 }
        ]
      },
      {
        paper: "PAPER_II",
        topics: [
          { name: "Introducing Indian Society", description: "Perspectives on the study of Indian society: Indological, structural-functional, Marxist; Impact of colonial rule on Indian society: agrarian structure, tribe, caste, nationalist movement.", order: 1 },
          { name: "Social Stratification", description: "Caste system: structural and ideological views, untouchability, changing trends; Class structure in India: agrarian and industrial classes; System of classes and castes; Minorities: social disabilities and affirmative action.", order: 2 },
          { name: "Social Change in India", description: "Vision of social transformation in India; State-led planned change, community development programmes, green revolution; Education and social change.", order: 3 },
          { name: "Rural and Agrarian Transformation", description: "Rural development programmes, panchayati raj and social change; Green revolution and social consequences; Land reforms, migration and agrarian unrest.", order: 4 },
          { name: "Social Movements in India", description: "Peasant and farmers movements; Women's movements; Backward classes and Dalit movements; Environmental movements; Ethnic and identity movements.", order: 5 }
        ]
      }
    ],
    isActive: true
  }
];

const seedOptionalSubjects = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB for optional subjects seeding...");

    for (const sub of officialOptionalSubjects) {
      await UPSCOptionalSubject.findOneAndUpdate(
        { name: sub.name },
        { $set: sub },
        { upsert: true, new: true }
      );
      console.log(`✅ Seeded optional subject: ${sub.name}`);
    }

    console.log("✅ All UPSC Optional Subjects seeded successfully.");
    process.exit(0);
  } catch (err) {
    console.error("Error seeding UPSC Optional Subjects:", err);
    process.exit(1);
  }
};

seedOptionalSubjects();
