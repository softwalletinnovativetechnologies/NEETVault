import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import UPSCOptionalSubject from "../models/UPSCOptionalSubject.model.js";

export const getOptionalSubjects = asyncHandler(async (req, res) => {
  const subjects = await UPSCOptionalSubject.find({ isActive: true }).sort({ name: 1 });
  return res.status(200).json(new ApiResponse(200, "Optional subjects retrieved successfully", subjects));
});

export const seedOptionalSubjects = asyncHandler(async (req, res) => {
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
            { name: "District Administration since Independence", description: "Changing role of the District Collector; District administration and local government (Panchayati Raj and Urban Local Governments).", order: 6 },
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
            { name: "Indian Nationalism", description: "Political strategies of India's freedom struggle; Constitutionalism to mass Satyagraha, Non-cooperation, Civil disobedience, Quit India, Militant national movements.", order: 4 }
          ]
        },
        {
          paper: "PAPER_II",
          topics: [
            { name: "Comparative Politics and IR", description: "Comparative politics: nature and major approaches; Globalisation; Approaches to International Relations; Key concepts; India and the World.", order: 1 }
          ]
        }
      ],
      isActive: true
    },
    {
      name: "Geography",
      paperI: "Physical and Human Geography - Geomorphology, Climatology, Oceanography, Biogeography, Environmental Geography, Perspectives in Human Geography, Economic Geography, Population & Settlement Geography.",
      paperII: "Geography of India - Physical Setting, Resources, Agriculture, Industry, Transport, Cultural Setting, Regional Development and Planning.",
      syllabus: [
        {
          paper: "PAPER_I",
          topics: [{ name: "Geomorphology & Climatology", description: "Factors controlling landform development, plate tectonics, climatology, heat budget, monsoons, cyclones.", order: 1 }]
        },
        {
          paper: "PAPER_II",
          topics: [{ name: "Physical Setting & Resources of India", description: "Physiography, drainage, climate, natural resources, agriculture, industry.", order: 1 }]
        }
      ],
      isActive: true
    },
    {
      name: "History",
      paperI: "Ancient and Medieval India - Sources, Pre-history, Indus Valley, Vedic period, Mauryan, Gupta, Delhi Sultanate, Mughal Empire.",
      paperII: "Modern India and World History - European penetration, British expansion, Freedom struggle, Post-independence consolidation, World History.",
      syllabus: [
        {
          paper: "PAPER_I",
          topics: [{ name: "Ancient & Medieval India", description: "Comprehensive study of sources, polity, economy and culture from IVC to Mughals.", order: 1 }]
        },
        {
          paper: "PAPER_II",
          topics: [{ name: "Modern India & World History", description: "Freedom struggle, post-independence consolidation, and major world historical events.", order: 1 }]
        }
      ],
      isActive: true
    },
    {
      name: "Sociology",
      paperI: "Sociological Thinkers and Methods - Sociology as a Science, Research Methods, Thinkers (Marx, Durkheim, Weber, Parsons, Merton), Stratification, Work, Religion, Social Change.",
      paperII: "Indian Society: Structure and Change - Perspectives on Indian Society, Social Stratification, Social Change, Rural & Agrarian Transformation, Social Movements.",
      syllabus: [
        {
          paper: "PAPER_I",
          topics: [{ name: "Sociological Thinkers & Methods", description: "Classical sociological theory, research methodology and stratification.", order: 1 }]
        },
        {
          paper: "PAPER_II",
          topics: [{ name: "Indian Society Structure & Change", description: "Caste, class, tribes, family, religion and social movements in India.", order: 1 }]
        }
      ],
      isActive: true
    },
    {
      name: "Agriculture",
      paperI: "Agronomy, Forestry, Plant Breeding, Seed Production, Soil Science, Agricultural Economics, Extension Education.",
      paperII: "Cell Biology, Plant Physiology, Horticulture, Plant Protection, Crop Pests and Diseases, Food Production and Management.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Agronomy & Crop Production", description: "Principles of agronomy, agro-meteorology, crop nutrition, weed management.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Animal Husbandry and Veterinary Science",
      paperI: "Animal Nutrition, Animal Physiology, Livestock Production & Management, Genetics & Animal Breeding.",
      paperII: "Milk & Milk Products Technology, Meat Hygiene, Veterinary Pathology, Pharmacology, Medicine & Surgery, Public Health.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Animal Nutrition & Breeding", description: "Principles of animal nutrition, feeding livestock, animal genetics and breeding.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Anthropology",
      paperI: "Physical Anthropology, Socio-Cultural Anthropology, Human Genetics, Archaeological Anthropology, Research Methods.",
      paperII: "Indian Anthropology: Evolution of Indian Culture, Caste system, Tribal cultures, Problems of tribal exploitation and welfare, Anthropology in development.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Physical & Social Anthropology", description: "Scope, development and branches of anthropology.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Botany",
      paperI: "Microbiology, Cryptogams, Gymnosperms, Angiosperms, Plant Anatomy, Embryology, Morphogenesis, Applied Botany.",
      paperII: "Cell Biology, Genetics, Molecular Biology, Evolution, Plant Breeding, Biotechnology, Physiology, Ecology and Phytogeography.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Microbiology & Plant Pathology", description: "Viruses, bacteria, fungi and plant diseases.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Chemistry",
      paperI: "Atomic Structure, Chemical Bonding, Gaseous State, Thermodynamics, Phase Rule, Electrochemistry, Kinetics, Photochemistry.",
      paperII: "Delocalised Covalent Bonding, Reaction Mechanisms, Pericyclic Reactions, Polymers, Synthetic Uses of Reagents, Photochemistry.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Physical Chemistry", description: "Quantum mechanics, thermodynamics, chemical kinetics.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Civil Engineering",
      paperI: "Engineering Mechanics, Engineering Materials, Strength of Materials, Structural Analysis, Design of Steel Structures, Design of Concrete & Masonry Structures.",
      paperII: "Fluid Mechanics, Open Channel Flow, Hydraulic Machines, Environmental Engineering, Water Resources Engineering, Geotechnical Engineering, Transportation Engineering.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Structural Engineering", description: "Mechanics, materials, analysis and design of structures.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Commerce and Accountancy",
      paperI: "Accounting and Finance: Financial Accounting, Cost Accounting, Financial Management, Financial Markets and Institutions.",
      paperII: "Organisation Theory and Behaviour, Human Resource Management, Industrial Relations.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Financial Accounting & Reporting", description: "Accounting standards, corporate financial statements, amalgamation and reconstruction.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Economics",
      paperI: "Advanced Microeconomics, Macroeconomics, Money and Banking, International Economics, Growth and Development, Public Finance.",
      paperII: "Indian Economy: Pre-independence and post-independence economic development, Agriculture, Industry, Foreign Trade, Planning in India.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Micro & Macroeconomics", description: "Consumer behavior, market structures, national income determination, monetary theory.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Electrical Engineering",
      paperI: "Encapsulated Circuit Theory, Electromagnetic Field Theory, Electrical Materials, Electrical Machines, Measurements and Instrumentation, Control Systems.",
      paperII: "Analog and Digital Electronics, Power Systems, Drives, Microprocessors and Microcontrollers, Communication Systems.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Circuit Theory & Field Theory", description: "Network analysis, electromagnetic fields, electrical materials.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Geology",
      paperI: "General Geology, Geomorphology, Structural Geology, Paleontology, Indian Stratigraphy, Hydrogeology.",
      paperII: "Mineralogy, Petrology, Economic Geology, Engineering Geology, Natural Hazards, Environmental Geology.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Physical Geology & Geomorphology", description: "Earth interior, plate tectonics, geological mapping.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Law",
      paperI: "Law of Contracts, Law of Torts, Law of Crimes, Law of Property, Administrative Law, Public International Law.",
      paperII: "Indian Constitutional Law, Administrative Law, Principles of Equity, Current Legal Developments.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Constitutional & Administrative Law", description: "Indian Constitution, federalism, fundamental rights, judicial review.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Management",
      paperI: "Managerial Function and Process, Organisational Behaviour, Decision Making, Strategic Management, Human Resource Management.",
      paperII: "Financial Management, Marketing Management, Production and Operations Management, Management Information Systems.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Management Principles & OB", description: "Management thought, planning, organizing, leading, controlling, organizational behavior.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Mathematics",
      paperI: "Linear Algebra, Calculus, Analytic Geometry, Ordinary Differential Equations, Dynamics & Statics, Vector Analysis.",
      paperII: "Algebra, Real Analysis, Complex Analysis, Linear Programming, Partial Differential Equations, Numerical Analysis and Computer Programming, Mechanics & Fluid Dynamics.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Linear Algebra & Calculus", description: "Vector spaces, matrices, differential calculus, integral calculus.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Mechanical Engineering",
      paperI: "Mechanics of Rigid Bodies, Mechanics of Deformable Bodies, Engineering Materials, Theory of Machines, Manufacturing Science.",
      paperII: "Thermodynamics, Gas Dynamics, Turbomachinery, Heat Transfer, Refrigeration and Air Conditioning, Power Plant Engineering.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Mechanics & Mechanisms", description: "Statics, dynamics, kinematics of machines, manufacturing processes.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Medical Science",
      paperI: "Human Anatomy, Human Physiology, Biochemistry, Pathology, Microbiology, Pharmacology, Forensic Medicine and Toxicology.",
      paperII: "General Medicine, Pediatrics, Dermatology, Ophthalmology, Otorhinolaryngology, Surgery, Obstetrics and Gynecology, Community Medicine.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Anatomy & Physiology", description: "Gross anatomy, histology, embryology, human physiology and biochemistry.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Philosophy",
      paperI: "History and Problems of Philosophy: Plato, Aristotle, Descartes, Spinoza, Leibniz, Locke, Berkeley, Hume, Kant, Hegel, Bradley, Moore, Russell, Wittgenstein, Indian Philosophy (Vedanta, Buddhism, Jainism, Nyaya).",
      paperII: "Socio-Political Philosophy, Philosophy of Religion.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Western & Indian Philosophy", description: "Metaphysics, epistemology, ethics and philosophical traditions.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Physics",
      paperI: "Mechanics, Waves and Oscillations, Electricity and Magnetism, Electromagnetic Theory and Blackbody Radiation, Thermal and Statistical Physics.",
      paperII: "Quantum Mechanics, Atomic and Molecular Physics, Nuclear and Particle Physics, Solid State Physics, Devices and Electronics.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Mechanics & Waves", description: "Newtonian mechanics, fluid mechanics, wave motion and oscillations.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Psychology",
      paperI: "Foundations of Psychology, Research Methodology, Attention, Perception, Learning, Memory, Thinking, Intelligence, Motivation, Emotion, Personality, Attitudes, Values, Social Cognition.",
      paperII: "Psychological Testing, Clinical Psychology, Psychological Disorders, Intervention, Application of Psychology to Education, Work, Community, Health, Information Technology.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Foundations & Cognitive Processes", description: "Introduction to psychology, methods, perception, learning, memory, intelligence.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Statistics",
      paperI: "Probability, Statistical Methods, Numerical Analysis, Operations Research.",
      paperII: "Sample Surveys, Design of Experiments, Statistical Quality Control, Econometrics, Demography, Vital Statistics.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Probability & Statistical Inference", description: "Probability theory, random variables, statistical distributions, hypothesis testing.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Zoology",
      paperI: "Non-Chordata and Chordata, Ecology, Ethology, Economic Zoology, Biostatistics, Instrumentation.",
      paperII: "Cell Biology, Genetics, Evolution, Systematics, Biochemistry, Physiology, Developmental Biology.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Non-Chordata & Chordata", description: "Classification and structural organization of invertebrate and vertebrate animals.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Assamese",
      paperI: "History of Assamese Language and Literature, Literary Criticism.",
      paperII: "Study of Literary Texts, Poetry, Drama, Prose, Fiction in Assamese.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Assamese Language", description: "Origin and development of Assamese language and literature.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Bengali",
      paperI: "History of Bengali Language and Literature, Literary Forms and Movements.",
      paperII: "Prescribed Texts in Bengali Poetry, Drama, Novels, Short Stories and Essays.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Bengali Language & Lit", description: "Evolution from Prakrit-Apabhramsha, Middle and Modern Bengali literature.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Bodo",
      paperI: "History of Bodo Language and Literature, Grammar and Phonology.",
      paperII: "Detailed study of Bodo poetry, drama, prose and folklore.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Bodo Language", description: "Bodo linguistic characteristics and literary history.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Dogri",
      paperI: "History of Dogri Language and Literature, Folk literature.",
      paperII: "Study of Dogri poetry, drama, fiction and prose.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Dogri Language", description: "Origin, development and dialects of Dogri.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - English",
      paperI: "History of English Literature (Chaucer to Modern Age), Literary Criticism and Theory.",
      paperII: "Detailed study of major British and Commonwealth literary texts, poetry, drama and fiction.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of English Literature", description: "Elizabethan age, Metaphysical poets, Restoration, Romanticism, Victorian era, Modernism.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Gujarati",
      paperI: "History of Gujarati Language and Literature, Forms of Literature.",
      paperII: "Prescribed classical and modern texts in Gujarati poetry, novel, drama and essay.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Gujarati Literature", description: "Medieval and modern epochs of Gujarati literature.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Hindi",
      paperI: "History of Hindi Language and Literature (Aadi kaal, Bhakti kaal, Reeti kaal, Adhunik kaal), Hindi Grammar and Linguistics.",
      paperII: "Detailed study of prescribed Hindi literary masterpieces (Kabir, Tulsidas, Prasad, Nirala, Premchand, Dinkar, etc.).",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Hindi Language & Lit", description: "Apabhramsha, Avadhi, Braj Bhasha, Khari Boli, literary movements.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Kannada",
      paperI: "History of Kannada Language and Literature, Literary Movements.",
      paperII: "Study of ancient epics, Vachana literature, modern Kannada poetry, drama and fiction.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Kannada Language", description: "Inscriptions, Halegannada, Nadugannada, Hosagannada.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Kashmiri",
      paperI: "History of Kashmiri Language and Literature, Grammar, Phonology.",
      paperII: "Study of Kashmiri poetry, Sufi poetry, drama and fiction.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Kashmiri Language", description: "Dardic branch, linguistic evolution, literary traditions.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Konkani",
      paperI: "History of Konkani Language, Dialects and Literature.",
      paperII: "Study of Konkani folk literature, poetry, short stories, novel and drama.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Konkani Language", description: "Indo-Aryan roots, Goan and coastal dialects, literary growth.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Maithili",
      paperI: "History of Maithili Language and Literature, Linguistics.",
      paperII: "Study of Vidyapati, Jyotirishwar, modern Maithili poetry, drama and fiction.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Maithili Language", description: "Magadhan Prakrit to modern Maithili, scripts and grammar.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Malayalam",
      paperI: "History of Malayalam Language and Literature, Literary Criticism.",
      paperII: "Prescribed classics of Malayalam poetry, novel, short stories, drama and travelogues.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Malayalam Language", description: "Manipravalam, Bhakti movement, modern Malayalam literature.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Manipuri",
      paperI: "History of Manipuri Language and Literature, Folk literature.",
      paperII: "Study of classical and modern Manipuri poetry, prose, drama and novel.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Manipuri Language", description: "Tibeto-Burman roots, script evolution, literary history.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Marathi",
      paperI: "History of Marathi Language and Literature, Dialects, Grammar.",
      paperII: "Study of Sant Sahitya (Dnyaneshwar, Tukaram), modern Marathi poetry, drama, Dalit literature, novel.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Marathi Language", description: "Prakrit-Apabhramsha roots, Yadava period, Maratha empire, modern Marathi literature.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Nepali",
      paperI: "History of Nepali Language and Literature, Folk culture and poetry.",
      paperII: "Study of Bhanubhakta, modern Nepali poetry, drama, novel and short story.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Nepali Language", description: "Indo-Aryan branch, linguistic growth in Himalayas.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Odia",
      paperI: "History of Odia Language and Literature, Grammar and Metrics.",
      paperII: "Study of Sarala Dasa, Panchasakha, Radhanath Ray, Fakir Mohan Senapati, modern Odia poetry and fiction.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Odia Language", description: "Brahmi script, stone inscriptions, medieval and modern Odia literature.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Punjabi",
      paperI: "History of Punjabi Language and Literature, Sufi poetry, Gurmat poetry.",
      paperII: "Study of modern Punjabi poetry, novel, short story, drama and criticism.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Punjabi Language", description: "Gurmukhi script, dialects, Sufi poetry of Waris Shah, Bulleh Shah.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Sanskrit",
      paperI: "Sanskrit Grammar, Linguistics, History of Sanskrit Literature, Epigraphy and Vedic Studies.",
      paperII: "Detailed study of Sanskrit classical poetry (Mahakavya), Drama (Nataka), Prose and Philosophy.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Sanskrit Grammar & Linguistics", description: "Panini's Ashtadhyayi, phonetics, etymology, history of classical literature.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Santali",
      paperI: "History of Santali Language and Literature, Ol Chiki script, Folk literature.",
      paperII: "Study of Santali poetry, drama, novel, short stories and folklore.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Santali Language", description: "Austroasiatic family, Ol Chiki script creation, literary development.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Sindhi",
      paperI: "History of Sindhi Language and Literature, Lexicography, Sufi poetry.",
      paperII: "Study of Sindhi poetry, drama, novel, short stories and essays.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Sindhi Language", description: "Indo-Aryan origin, Perso-Arabic and Devanagari scripts, Shah Abdul Latif.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Tamil",
      paperI: "History of Tamil Language and Literature, Sangam literature, Grammar (Tolkappiyam).",
      paperII: "Study of classical epics, Bhakti literature, modern Tamil poetry, novel, short story and drama.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Tamil Language & Sangam Lit", description: "Classic Tamil literature, Tolkappiyam, classical grammar and poetry.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Telugu",
      paperI: "History of Telugu Language and Literature, Classical and modern grammar.",
      paperII: "Study of Kavitrayam, Prabandha period, modern Telugu poetry, novel, drama and short story.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Telugu Language", description: "Dravidian family, inscriptions, Kavitrayam and modern Telugu literature.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Literature - Urdu",
      paperI: "History of Urdu Language and Literature, Deccani Urdu, Fort William College, Poetry forms (Ghazal, Masnavi, Marsiya).",
      paperII: "Detailed study of Urdu classical and modern poets (Mir, Ghalib, Iqbal) and prose writers (Manto, Krishan Chander, Qurratulain Hyder).",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "History of Urdu Language & Lit", description: "Origin theories, Deccani literature, Lucknow and Delhi schools of poetry.", order: 1 }] }],
      isActive: true
    },
    {
      name: "Forestry",
      paperI: "Silviculture, Silvicultural Systems, Agroforestry, Surveying and Forest Engineering, Forest Ecology.",
      paperII: "Forest Management, Forest Working Plans, Forest Mensuration, Forest Remote Sensing, Forest Protection and Wildlife Management.",
      syllabus: [{ paper: "PAPER_I", topics: [{ name: "Silviculture & Forest Ecology", description: "General silviculture, forest soils, ecological principles.", order: 1 }] }],
      isActive: true
    }
  ];

  for (const sub of officialOptionalSubjects) {
    await UPSCOptionalSubject.findOneAndUpdate(
      { name: sub.name },
      { $set: sub },
      { upsert: true, new: true }
    );
  }

  return res.status(200).json(new ApiResponse(200, "Optional subjects seeded successfully"));
});
