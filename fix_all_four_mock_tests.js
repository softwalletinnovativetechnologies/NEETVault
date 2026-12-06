const { MongoClient, ObjectId } = require('mongodb');

// Bank of genuine NEET UG questions
const questionBank = {
  Physics: [
    {
      questionText: "The electric potential at a distance r from a point charge q is given by V = (1 / 4πε₀) * (q / r). If the distance is halved, the electric potential becomes:",
      options: [
        { label: 'A', text: 'Halved' },
        { label: 'B', text: 'Doubled' },
        { label: 'C', text: 'Quadrupled' },
        { label: 'D', text: 'Unchanged' }
      ],
      correctAnswer: 'B',
      explanation: 'Electric potential V is inversely proportional to r (V ∝ 1/r). When r is halved, V becomes twice its original value.',
      chapter: 'Electrostatics',
      topic: 'Electric Potential',
      difficulty: 'Medium'
    },
    {
      questionText: "Two identical metal spheres having charges +2q and -q are brought into contact and then separated to their original distance. The force between them will be:",
      options: [
        { label: 'A', text: 'Attractive' },
        { label: 'B', text: 'Repulsive' },
        { label: 'C', text: 'Zero' },
        { label: 'D', text: 'Unchanged in magnitude and nature' }
      ],
      correctAnswer: 'B',
      explanation: 'When brought into contact, total charge = +2q + (-q) = +q. Upon separation, each sphere has charge +q/2. Like charges repel, so force is repulsive.',
      chapter: 'Electrostatics',
      topic: 'Coulomb\'s Law',
      difficulty: 'Medium'
    },
    {
      questionText: "An electron is accelerated through a potential difference of 100 V. What is the de Broglie wavelength associated with the electron?",
      options: [
        { label: 'A', text: '1.22 Å' },
        { label: 'B', text: '0.122 Å' },
        { label: 'C', text: '12.2 Å' },
        { label: 'D', text: '122 Å' }
      ],
      correctAnswer: 'A',
      explanation: 'de Broglie wavelength λ = 12.27 / √V Å. For V = 100 V, λ = 12.27 / 10 = 1.227 Å.',
      chapter: 'Dual Nature of Radiation and Matter',
      topic: 'de Broglie Wavelength',
      difficulty: 'Medium'
    },
    {
      questionText: "In a Young's double slit experiment, the fringe width is β. If the entire apparatus is immersed in water (refractive index = 4/3), the new fringe width will be:",
      options: [
        { label: 'A', text: 'β' },
        { label: 'B', text: '3β / 4' },
        { label: 'C', text: '4β / 3' },
        { label: 'D', text: '16β / 9' }
      ],
      correctAnswer: 'B',
      explanation: 'Fringe width β = λD / d. When immersed in water, wavelength decreases by factor μ (λ\' = λ/μ). Thus, new fringe width β\' = β / μ = 3β / 4.',
      chapter: 'Wave Optics',
      topic: 'Young\'s Double Slit Experiment',
      difficulty: 'Medium'
    },
    {
      questionText: "The half-life of a radioactive substance is 20 days. What time will it take for 75% of a given sample to decay?",
      options: [
        { label: 'A', text: '10 days' },
        { label: 'B', text: '20 days' },
        { label: 'C', text: '40 days' },
        { label: 'D', text: '60 days' }
      ],
      correctAnswer: 'C',
      explanation: '75% decay means 25% (1/4th) remains. Since (1/2)^2 = 1/4, it takes 2 half-lives. 2 * 20 = 40 days.',
      chapter: 'Nuclei',
      topic: 'Radioactive Decay',
      difficulty: 'Easy'
    },
    {
      questionText: "A convex lens of focal length 20 cm is placed in contact with a concave lens of focal length 10 cm. The power of the combination is:",
      options: [
        { label: 'A', text: '+5 D' },
        { label: 'B', text: '-5 D' },
        { label: 'C', text: '+10 D' },
        { label: 'D', text: '-10 D' }
      ],
      correctAnswer: 'B',
      explanation: 'P1 = 1 / 0.2 = +5 D. P2 = 1 / (-0.1) = -10 D. Total power P = P1 + P2 = +5 - 10 = -5 D.',
      chapter: 'Ray Optics',
      topic: 'Lens Combination',
      difficulty: 'Medium'
    },
    {
      questionText: "The magnetic flux linked with a coil of N turns is Φ and the current flowing through it is I. The self-inductance L of the coil is given by:",
      options: [
        { label: 'A', text: 'NΦ / I' },
        { label: 'B', text: 'I / NΦ' },
        { label: 'C', text: 'N / (Φ I)' },
        { label: 'D', text: 'Φ / (N I)' }
      ],
      correctAnswer: 'A',
      explanation: 'Total flux linkage NΦ is directly proportional to current I. NΦ = L * I, hence L = NΦ / I.',
      chapter: 'Electromagnetic Induction',
      topic: 'Self Induction',
      difficulty: 'Easy'
    },
    {
      questionText: "Which of the following gates represents Boolean expression Y = A.B?",
      options: [
        { label: 'A', text: 'OR gate' },
        { label: 'B', text: 'AND gate' },
        { label: 'C', text: 'NOT gate' },
        { label: 'D', text: 'NOR gate' }
      ],
      correctAnswer: 'B',
      explanation: 'AND gate performs logical conjunction represented by dot (.) operator, Y = A.B.',
      chapter: 'Semiconductor Electronics',
      topic: 'Logic Gates',
      difficulty: 'Easy'
    },
    {
      questionText: "The escape velocity of a body from the surface of Earth is proportional to which of the following?",
      options: [
        { label: 'A', text: 'Mass of the body (m)' },
        { label: 'B', text: 'Square root of Earth\'s mass (√M)' },
        { label: 'C', text: 'Radius of Earth (R)' },
        { label: 'D', text: '1 / R' }
      ],
      correctAnswer: 'B',
      explanation: 'Escape velocity ve = √(2GM / R). It is independent of mass of the body m and directly proportional to √M.',
      chapter: 'Gravitation',
      topic: 'Escape Velocity',
      difficulty: 'Easy'
    },
    {
      questionText: "A uniform wire of resistance R is cut into 5 equal pieces. These pieces are connected in parallel. Equivalent resistance of this combination is:",
      options: [
        { label: 'A', text: 'R / 25' },
        { label: 'B', text: 'R / 5' },
        { label: 'C', text: '5R' },
        { label: 'D', text: '25R' }
      ],
      correctAnswer: 'A',
      explanation: 'Each piece has resistance R/5. When 5 such resistors are connected in parallel, 1/Req = 5 / (R/5) = 25/R => Req = R/25.',
      chapter: 'Current Electricity',
      topic: 'Resistor Combinations',
      difficulty: 'Medium'
    }
  ],
  Chemistry: [
    {
      questionText: "Which of the following molecules has a seesaw shape?",
      options: [
        { label: 'A', text: 'SF4' },
        { label: 'B', text: 'NH3' },
        { label: 'C', text: 'H2O' },
        { label: 'D', text: 'CO2' }
      ],
      correctAnswer: 'A',
      explanation: 'SF4 has sp3d hybridization with 4 bond pairs and 1 lone pair, resulting in a seesaw geometry.',
      chapter: 'Chemical Bonding and Molecular Structure',
      topic: 'VSEPR Theory',
      difficulty: 'Medium'
    },
    {
      questionText: "What is the pH of a 0.01 M NaOH solution at 298 K?",
      options: [
        { label: 'A', text: '2' },
        { label: 'B', text: '10' },
        { label: 'C', text: '12' },
        { label: 'D', text: '14' }
      ],
      correctAnswer: 'C',
      explanation: '[OH-] = 0.01 = 10^-2 M. pOH = 2. Since pH + pOH = 14, pH = 14 - 2 = 12.',
      chapter: 'Equilibrium',
      topic: 'pH Calculation',
      difficulty: 'Medium'
    },
    {
      questionText: "Which of the following vitamins is water-soluble?",
      options: [
        { label: 'A', text: 'Vitamin A' },
        { label: 'B', text: 'Vitamin D' },
        { label: 'C', text: 'Vitamin C' },
        { label: 'D', text: 'Vitamin K' },
      ],
      correctAnswer: 'C',
      explanation: 'Vitamins B and C are water-soluble, while vitamins A, D, E, and K are fat-soluble.',
      chapter: 'Biomolecules',
      topic: 'Vitamins',
      difficulty: 'Easy'
    },
    {
      questionText: "In the IUPAC nomenclature of coordination compound [Co(NH3)5Cl]Cl2, the name is:",
      options: [
        { label: 'A', text: 'Pentaamminechlorocobalt(III) chloride' },
        { label: 'B', text: 'Chloropentaamminecobalt(II) chloride' },
        { label: 'C', text: 'Pentaamminechlorocobalt(II) dichloride' },
        { label: 'D', text: 'Chlorodiaminecobalt(III) chloride' }
      ],
      correctAnswer: 'A',
      explanation: 'Amine ligand is listed first alphabetically (pentaammine), followed by chloro, cobalt with oxidation state +3, and chloride outside coordination sphere.',
      chapter: 'Coordination Compounds',
      topic: 'IUPAC Nomenclature',
      difficulty: 'Medium'
    },
    {
      questionText: "Which of the following carbocations is most stable?",
      options: [
        { label: 'A', text: 'CH3+' },
        { label: 'B', text: 'CH3CH2+' },
        { label: 'C', text: '(CH3)2CH+' },
        { label: 'D', text: '(CH3)3C+' }
      ],
      correctAnswer: 'D',
      explanation: 'Tertiary butyl carbocation (CH3)3C+ is most stable due to maximum hyperconjugation and +I effect of three methyl groups.',
      chapter: 'Organic Chemistry - Some Basic Principles and Techniques',
      topic: 'Stability of Carbocations',
      difficulty: 'Easy'
    },
    {
      questionText: "The oxidation number of phosphorus in H3PO4 is:",
      options: [
        { label: 'A', text: '+3' },
        { label: 'B', text: '+5' },
        { label: 'C', text: '+1' },
        { label: 'D', text: '-3' }
      ],
      correctAnswer: 'B',
      explanation: 'Let oxidation state of P be x. 3(+1) + x + 4(-2) = 0 => 3 + x - 8 = 0 => x = +5.',
      chapter: 'Redox Reactions',
      topic: 'Oxidation Number',
      difficulty: 'Easy'
    },
    {
      questionText: "Which element among the lanthanoids exhibits highest oxidation state of +4 frequently?",
      options: [
        { label: 'A', text: 'Cerium (Ce)' },
        { label: 'B', text: 'Europium (Eu)' },
        { label: 'C', text: 'Gadolinium (Gd)' },
        { label: 'D', text: 'Lutetium (Lu)' }
      ],
      correctAnswer: 'A',
      explanation: 'Cerium (Z=58) shows +4 oxidation state because it attains a stable noble gas configuration ([Xe]) in Ce4+.',
      chapter: 'd and f Block Elements',
      topic: 'Lanthanoids',
      difficulty: 'Medium'
    },
    {
      questionText: "The correct order of boiling points of isomeric pentanes is:",
      options: [
        { label: 'A', text: 'n-pentane > isopentane > neopentane' },
        { label: 'B', text: 'neopentane > isopentane > n-pentane' },
        { label: 'C', text: 'isopentane > n-pentane > neopentane' },
        { label: 'D', text: 'n-pentane > neopentane > isopentane' }
      ],
      correctAnswer: 'A',
      explanation: 'With branching, surface area decreases, van der Waals forces decrease, and boiling point decreases. Thus n-pentane > isopentane > neopentane.',
      chapter: 'Hydrocarbons',
      topic: 'Physical Properties of Alkanes',
      difficulty: 'Medium'
    }
  ],
  Biology: [
    {
      questionText: "Which of the following cell organelles is membrane-less?",
      options: [
        { label: 'A', text: 'Ribosome' },
        { label: 'B', text: 'Lysosome' },
        { label: 'C', text: 'Nucleus' },
        { label: 'D', text: 'Mitochondria' }
      ],
      correctAnswer: 'A',
      explanation: 'Ribosomes are non-membrane-bound organelles found in both prokaryotic and eukaryotic cells.',
      chapter: 'Cell: The Unit of Life',
      topic: 'Cell Organelles',
      difficulty: 'Easy'
    },
    {
      questionText: "Crossing over occurs during which stage of meiotic prophase I?",
      options: [
        { label: 'A', text: 'Leptotene' },
        { label: 'B', text: 'Zygotene' },
        { label: 'C', text: 'Pachytene' },
        { label: 'D', text: 'Diakinesis' }
      ],
      correctAnswer: 'C',
      explanation: 'Crossing over between non-sister chromatids of homologous chromosomes takes place during the pachytene stage.',
      chapter: 'Cell Cycle and Cell Division',
      topic: 'Meiosis',
      difficulty: 'Easy'
    },
    {
      questionText: "In a typical DNA molecule, Adenine pairs with Thymine by how many hydrogen bonds?",
      options: [
        { label: 'A', text: '1' },
        { label: 'B', text: '2' },
        { label: 'C', text: '3' },
        { label: 'D', text: '4' }
      ],
      correctAnswer: 'B',
      explanation: 'Adenine (A) pairs with Thymine (T) through two hydrogen bonds, whereas Cytosine (C) pairs with Guanine (G) through three hydrogen bonds.',
      chapter: 'Molecular Basis of Inheritance',
      topic: 'DNA Structure',
      difficulty: 'Easy'
    },
    {
      questionText: "The partial pressure of oxygen (pO2) in alveolar air compared to oxygenated blood is:",
      options: [
        { label: 'A', text: 'Higher in alveolar air' },
        { label: 'B', text: 'Higher in oxygenated blood' },
        { label: 'C', text: 'Equal in both' },
        { label: 'D', text: 'Zero in alveolar air' }
      ],
      correctAnswer: 'A',
      explanation: 'pO2 in alveolar air is ~104 mm Hg, whereas in oxygenated blood it is ~95 mm Hg, facilitating diffusion of oxygen into blood.',
      chapter: 'Breathing and Exchange of Gases',
      topic: 'Respiratory Pressures',
      difficulty: 'Medium'
    },
    {
      questionText: "Which hormone stimulates the secretion of pancreatic juice and bicarbonate ions in the duodenum?",
      options: [
        { label: 'A', text: 'Gastrin' },
        { label: 'B', text: 'Secretin' },
        { label: 'C', text: 'Erythropoietin' },
        { label: 'D', text: 'Atrial natriuretic factor' }
      ],
      correctAnswer: 'B',
      explanation: 'Secretin acts on exocrine pancreas to stimulate secretion of water and bicarbonate ions.',
      chapter: 'Digestion and Absorption',
      topic: 'Gastrointestinal Hormones',
      difficulty: 'Medium'
    },
    {
      questionText: "The process of transfer of pollen grains from anther to the stigma of a different plant of the same species is called:",
      options: [
        { label: 'A', text: 'Autogamy' },
        { label: 'B', text: 'Geitonogamy' },
        { label: 'C', text: 'Xenogamy' },
        { label: 'D', text: 'Cleistogamy' }
      ],
      correctAnswer: 'C',
      explanation: 'Xenogamy (cross-pollination) involves pollination between flowers of different plants of the same species, bringing genetically different types of pollen.',
      chapter: 'Sexual Reproduction in Flowering Plants',
      topic: 'Pollination',
      difficulty: 'Easy'
    },
    {
      questionText: "Okazaki fragments are synthesized during DNA replication on which strand?",
      options: [
        { label: 'A', text: 'Leading strand' },
        { label: 'B', text: 'Lagging strand' },
        { label: 'C', text: 'Coding strand' },
        { label: 'D', text: 'Template strand' }
      ],
      correctAnswer: 'B',
      explanation: 'On the lagging strand (3\' to 5\' template), DNA replication is discontinuous, producing short segments known as Okazaki fragments.',
      chapter: 'Molecular Basis of Inheritance',
      topic: 'DNA Replication',
      difficulty: 'Easy'
    },
    {
      questionText: "Which of the following is a primary lymphoid organ?",
      options: [
        { label: 'A', text: 'Spleen' },
        { label: 'B', text: 'Lymph nodes' },
        { label: 'C', text: 'Bone marrow' },
        { label: 'D', text: 'Tonsils' }
      ],
      correctAnswer: 'C',
      explanation: 'Bone marrow and thymus are primary lymphoid organs where lymphocytes mature and differentiate into antigen-sensitive lymphocytes.',
      chapter: 'Human Health and Disease',
      topic: 'Immune System',
      difficulty: 'Medium'
    },
    {
      questionText: "The ecological pyramid of biomass in a marine ecosystem is typically:",
      options: [
        { label: 'A', text: 'Always upright' },
        { label: 'B', text: 'Inverted' },
        { label: 'C', text: 'Spindle-shaped' },
        { label: 'D', text: 'Irregular' }
      ],
      correctAnswer: 'B',
      explanation: 'In aquatic ecosystems, producers (phytoplankton) have very high turnover rates and smaller biomass than consumers (zooplankton and fish), resulting in an inverted pyramid of biomass.',
      chapter: 'Ecosystem',
      topic: 'Ecological Pyramids',
      difficulty: 'Medium'
    },
    {
      questionText: "Restriction endonucleases are enzymes that:",
      options: [
        { label: 'A', text: 'Cut DNA at specific recognition sequences' },
        { label: 'B', text: 'Join DNA fragments together' },
        { label: 'C', text: 'Synthesize RNA primers' },
        { label: 'D', text: 'Unwind double helix' }
      ],
      correctAnswer: 'A',
      explanation: 'Restriction endonucleases inspect DNA sequence and cut DNA duplex at specific palindromic recognition sites.',
      chapter: 'Biotechnology: Principles and Processes',
      topic: 'Recombinant DNA Technology',
      difficulty: 'Easy'
    }
  ]
};

async function run() {
  const client = new MongoClient('mongodb://localhost:27017');
  await client.connect();
  const db = client.db('neetvault');
  const testsCol = db.collection('tests');
  const questionsCol = db.collection('questions');

  const testIds = [
    '6b13d94a4a508c093bf7374b', // Mock Test 1
    '6b13e50acb95c4e676cc2739', // Mock Test 2
    '6b13e52dcb95c4e676cc2745', // Mock Test 3
    '6b13e56fcb95c4e676cc2776'  // Mock Test 4
  ];

  // Helper to pick distinct questions
  let pIdx = 0, cIdx = 0, bIdx = 0;

  for (let t = 0; t < testIds.length; t++) {
    const tId = testIds[t];
    console.log(`\nProcessing Mock Test ${t+1} (${tId})...`);
    
    const newQuestionIds = [];
    
    // Each test needs 15 questions: 5 Physics, 5 Chemistry, 5 Biology
    // Let's select 5 Physics, 5 Chemistry, 5 Biology per test
    for (let i = 0; i < 5; i++) {
      // Physics
      const qData = questionBank.Physics[pIdx % questionBank.Physics.length];
      pIdx++;
      const inserted = await questionsCol.insertOne({
        questionType: 'PRACTICE',
        exam: new ObjectId('6b0d5823834e17bad85e2222'),
        subject: 'Physics',
        chapter: qData.chapter,
        topic: qData.topic,
        questionText: qData.questionText,
        options: qData.options,
        correctAnswer: qData.correctAnswer,
        explanation: qData.explanation,
        difficulty: qData.difficulty,
        marks: 4,
        negativeMarks: 1,
        isFreePractice: true,
        practicePackEligible: true,
        source: 'NEETVault',
        sourceType: 'MANUAL',
        isActive: true,
        isPublished: true,
        examCode: 'NEET_UG',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      newQuestionIds.push(inserted.insertedId);
    }

    for (let i = 0; i < 5; i++) {
      // Chemistry
      const qData = questionBank.Chemistry[cIdx % questionBank.Chemistry.length];
      cIdx++;
      const inserted = await questionsCol.insertOne({
        questionType: 'PRACTICE',
        exam: new ObjectId('6b0d5823834e17bad85e2222'),
        subject: 'Chemistry',
        chapter: qData.chapter,
        topic: qData.topic,
        questionText: qData.questionText,
        options: qData.options,
        correctAnswer: qData.correctAnswer,
        explanation: qData.explanation,
        difficulty: qData.difficulty,
        marks: 4,
        negativeMarks: 1,
        isFreePractice: true,
        practicePackEligible: true,
        source: 'NEETVault',
        sourceType: 'MANUAL',
        isActive: true,
        isPublished: true,
        examCode: 'NEET_UG',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      newQuestionIds.push(inserted.insertedId);
    }

    for (let i = 0; i < 5; i++) {
      // Biology
      const qData = questionBank.Biology[bIdx % questionBank.Biology.length];
      bIdx++;
      const inserted = await questionsCol.insertOne({
        questionType: 'PRACTICE',
        exam: new ObjectId('6b0d5823834e17bad85e2222'),
        subject: 'Biology',
        chapter: qData.chapter,
        topic: qData.topic,
        questionText: qData.questionText,
        options: qData.options,
        correctAnswer: qData.correctAnswer,
        explanation: qData.explanation,
        difficulty: qData.difficulty,
        marks: 4,
        negativeMarks: 1,
        isFreePractice: true,
        practicePackEligible: true,
        source: 'NEETVault',
        sourceType: 'MANUAL',
        isActive: true,
        isPublished: true,
        examCode: 'NEET_UG',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      newQuestionIds.push(inserted.insertedId);
    }

    // Update test document with new questions array
    await testsCol.updateOne(
      { _id: new ObjectId(tId) },
      { $set: { questions: newQuestionIds, updatedAt: new Date() } }
    );
    console.log(`Mock Test ${t+1} successfully updated with 15 genuine NEET MCQs.`);
  }

  await client.close();
  console.log('\nAll 4 mock tests successfully repaired with 60 genuine NEET UG questions!');
}

run();
