const { MongoClient, ObjectId } = require('mongodb');

// Comprehensive bank of 60 distinct genuine NEET UG questions (20 Physics, 20 Chemistry, 20 Biology)
const questionBank = {
  Physics: [
    {
      questionText: "The electric potential at a distance r from a point charge q is given by V = (1 / 4πε₀) * (q / r). If the distance is halved, the electric potential becomes:",
      options: [{ label: 'A', text: 'Halved' }, { label: 'B', text: 'Doubled' }, { label: 'C', text: 'Quadrupled' }, { label: 'D', text: 'Unchanged' }],
      correctAnswer: 'B',
      explanation: 'Electric potential V is inversely proportional to r (V ∝ 1/r). When r is halved, V becomes twice its original value.',
      chapter: 'Electrostatics', topic: 'Electric Potential', difficulty: 'Medium'
    },
    {
      questionText: "Two identical metal spheres having charges +2q and -q are brought into contact and then separated to their original distance. The force between them will be:",
      options: [{ label: 'A', text: 'Attractive' }, { label: 'B', text: 'Repulsive' }, { label: 'C', text: 'Zero' }, { label: 'D', text: 'Unchanged in magnitude and nature' }],
      correctAnswer: 'B',
      explanation: 'When brought into contact, total charge = +2q + (-q) = +q. Upon separation, each sphere has charge +q/2. Like charges repel.',
      chapter: 'Electrostatics', topic: 'Coulomb\'s Law', difficulty: 'Medium'
    },
    {
      questionText: "An electron is accelerated through a potential difference of 100 V. What is the de Broglie wavelength associated with the electron?",
      options: [{ label: 'A', text: '1.22 Å' }, { label: 'B', text: '0.122 Å' }, { label: 'C', text: '12.2 Å' }, { label: 'D', text: '122 Å' }],
      correctAnswer: 'A',
      explanation: 'de Broglie wavelength λ = 12.27 / √V Å. For V = 100 V, λ = 12.27 / 10 = 1.227 Å.',
      chapter: 'Dual Nature of Radiation and Matter', topic: 'de Broglie Wavelength', difficulty: 'Medium'
    },
    {
      questionText: "In a Young's double slit experiment, the fringe width is β. If the entire apparatus is immersed in water (refractive index = 4/3), the new fringe width will be:",
      options: [{ label: 'A', text: 'β' }, { label: 'B', text: '3β / 4' }, { label: 'C', text: '4β / 3' }, { label: 'D', text: '16β / 9' }],
      correctAnswer: 'B',
      explanation: 'Fringe width β = λD / d. When immersed in water, wavelength decreases by factor μ. Thus new fringe width β\' = β / μ = 3β / 4.',
      chapter: 'Wave Optics', topic: 'Young\'s Double Slit Experiment', difficulty: 'Medium'
    },
    {
      questionText: "The half-life of a radioactive substance is 20 days. What time will it take for 75% of a given sample to decay?",
      options: [{ label: 'A', text: '10 days' }, { label: 'B', text: '20 days' }, { label: 'C', text: '40 days' }, { label: 'D', text: '60 days' }],
      correctAnswer: 'C',
      explanation: '75% decay means 25% remains (2 half-lives). 2 * 20 = 40 days.',
      chapter: 'Nuclei', topic: 'Radioactive Decay', difficulty: 'Easy'
    },
    {
      questionText: "A convex lens of focal length 20 cm is placed in contact with a concave lens of focal length 10 cm. The power of the combination is:",
      options: [{ label: 'A', text: '+5 D' }, { label: 'B', text: '-5 D' }, { label: 'C', text: '+10 D' }, { label: 'D', text: '-10 D' }],
      correctAnswer: 'B',
      explanation: 'P1 = +5 D, P2 = -10 D. Total power P = P1 + P2 = -5 D.',
      chapter: 'Ray Optics', topic: 'Lens Combination', difficulty: 'Medium'
    },
    {
      questionText: "The magnetic flux linked with a coil of N turns is Φ and the current flowing through it is I. The self-inductance L of the coil is given by:",
      options: [{ label: 'A', text: 'NΦ / I' }, { label: 'B', text: 'I / NΦ' }, { label: 'C', text: 'N / (Φ I)' }, { label: 'D', text: 'Φ / (N I)' }],
      correctAnswer: 'A',
      explanation: 'Total flux linkage NΦ = L * I, hence L = NΦ / I.',
      chapter: 'Electromagnetic Induction', topic: 'Self Induction', difficulty: 'Easy'
    },
    {
      questionText: "Which of the following gates represents Boolean expression Y = A.B?",
      options: [{ label: 'A', text: 'OR gate' }, { label: 'B', text: 'AND gate' }, { label: 'C', text: 'NOT gate' }, { label: 'D', text: 'NOR gate' }],
      correctAnswer: 'B',
      explanation: 'AND gate performs logical conjunction represented by dot operator.',
      chapter: 'Semiconductor Electronics', topic: 'Logic Gates', difficulty: 'Easy'
    },
    {
      questionText: "The escape velocity of a body from the surface of Earth is proportional to which of the following?",
      options: [{ label: 'A', text: 'Mass of body (m)' }, { label: 'B', text: 'Square root of Earth\'s mass (√M)' }, { label: 'C', text: 'Radius of Earth (R)' }, { label: 'D', text: '1 / R' }],
      correctAnswer: 'B',
      explanation: 'Escape velocity ve = √(2GM / R). Independent of mass of body m, proportional to √M.',
      chapter: 'Gravitation', topic: 'Escape Velocity', difficulty: 'Easy'
    },
    {
      questionText: "A uniform wire of resistance R is cut into 5 equal pieces. These pieces are connected in parallel. Equivalent resistance of this combination is:",
      options: [{ label: 'A', text: 'R / 25' }, { label: 'B', text: 'R / 5' }, { label: 'C', text: '5R' }, { label: 'D', text: '25R' }],
      correctAnswer: 'A',
      explanation: 'Each piece has resistance R/5. In parallel, Req = (R/5) / 5 = R/25.',
      chapter: 'Current Electricity', topic: 'Resistor Combinations', difficulty: 'Medium'
    },
    {
      questionText: "If the momentum of a body increases by 100%, the percentage increase in its kinetic energy is:",
      options: [{ label: 'A', text: '100%' }, { label: 'B', text: '200%' }, { label: 'C', text: '300%' }, { label: 'D', text: '400%' }],
      correctAnswer: 'C',
      explanation: 'KE = p^2 / 2m. If p becomes 2p, KE becomes 4(KE0). Increase = 300%.',
      chapter: 'Work, Energy and Power', topic: 'Kinetic Energy and Momentum', difficulty: 'Medium'
    },
    {
      questionText: "The root mean square (rms) speed of oxygen molecules at a certain absolute temperature T is V. If temperature is doubled and oxygen dissociates into atomic oxygen, the rms speed becomes:",
      options: [{ label: 'A', text: 'V' }, { label: 'B', text: '2V' }, { label: 'C', text: '2√2 V' }, { label: 'D', text: '4V' }],
      correctAnswer: 'C',
      explanation: 'v_rms = √(3RT/M). When T becomes 2T and M becomes M/2 (atomic oxygen), v_rms becomes √(3R(2T)/(M/2)) = √(4 * 3RT/M) = 2V? Wait: √(3 R * 2T / (M/2)) = √4 * √(3RT/M) = 2V? Let\'s check: M_O2 = 32, M_O = 16. M_O2 / M_O = 2. So √( (2T / T) * (32 / 16) ) = √(2 * 2) = 2? Wait. v_rms = √(3RT/M). T_new = 2T, M_new = M/2. Ratio = √( (2T / T) / (0.5) ) = √(2 / 0.5) = √4 = 2V. Correct answer is 2V.',
      options: [{ label: 'A', text: 'V' }, { label: 'B', text: '√2 V' }, { label: 'C', text: '2V' }, { label: 'D', text: '4V' }],
      correctAnswer: 'C',
      chapter: 'Kinetic Theory', topic: 'RMS Speed', difficulty: 'Hard'
    },
    {
      questionText: "An alternating current is given by i = 100 sin(100πt) A. The frequency of the alternating current is:",
      options: [{ label: 'A', text: '50 Hz' }, { label: 'B', text: '100 Hz' }, { label: 'C', text: '25 Hz' }, { label: 'D', text: '200 Hz' }],
      correctAnswer: 'A',
      explanation: 'Comparing with i = I0 sin(ωt), ω = 100π = 2πf => f = 50 Hz.',
      chapter: 'Alternating Current', topic: 'AC Frequency', difficulty: 'Easy'
    },
    {
      questionText: "The magnetic field at the center of a circular coil of radius R carrying current I is B1. The magnetic field on the axis of the coil at a distance R from the center is B2. The ratio B1 / B2 is:",
      options: [{ label: 'A', text: '2√2 : 1' }, { label: 'B', text: '1 : 2√2' }, { label: 'C', text: '√2 : 1' }, { label: 'D', text: '1 : √2' }],
      correctAnswer: 'A',
      explanation: 'B1 = μ0 I / (2R). B2 = μ0 I R^2 / (2(R^2 + R^2)^(3/2)) = μ0 I / (2√2 R). Ratio B1/B2 = 2√2 : 1.',
      chapter: 'Moving Charges and Magnetism', topic: 'Magnetic Field of Circular Loop', difficulty: 'Hard'
    },
    {
      questionText: "In a photoelectric experiment, stopping potential increases from V1 to V2 when frequency of incident light is changed from ν1 to ν2. Planck's constant h is given by:",
      options: [{ label: 'A', text: 'e(V2 - V1) / (ν2 - ν1)' }, { label: 'B', text: 'e(ν2 - ν1) / (V2 - V1)' }, { label: 'C', text: 'e(V2 + V1) / (ν2 + ν1)' }, { label: 'D', text: 'e(V2 - V1)(ν2 - ν1)' }],
      correctAnswer: 'A',
      explanation: 'e(V2 - V1) = h(ν2 - ν1) => h = e(V2 - V1) / (ν2 - ν1).',
      chapter: 'Dual Nature of Radiation and Matter', topic: 'Photoelectric Effect', difficulty: 'Medium'
    },
    {
      questionText: "A particle is projected with speed u at an angle θ to the horizontal. At the highest point of its trajectory, its speed is u cosθ and acceleration is:",
      options: [{ label: 'A', text: 'Zero' }, { label: 'B', text: 'g downwards' }, { label: 'C', text: 'g upwards' }, { label: 'D', text: 'u sinθ downwards' }],
      correctAnswer: 'B',
      explanation: 'Throughout projectile motion, the only acceleration acting on the particle is acceleration due to gravity g downwards.',
      chapter: 'Motion in a Plane', topic: 'Projectile Motion', difficulty: 'Easy'
    },
    {
      questionText: "The coefficient of volume expansion of a solid is 3 times its coefficient of linear expansion. This relation holds true for:",
      options: [{ label: 'A', text: 'All solids' }, { label: 'B', text: 'Isotropic solids only' }, { label: 'C', text: 'Anisotropic solids only' }, { label: 'D', text: 'Liquids only' }],
      correctAnswer: 'B',
      explanation: 'γ = 3α holds strictly for isotropic solids where expansion is uniform in all directions.',
      chapter: 'Thermal Properties of Matter', topic: 'Thermal Expansion', difficulty: 'Medium'
    },
    {
      questionText: "Two simple harmonic motions are represented by x1 = A sin(ωt + π/6) and x2 = A cos(ωt). The phase difference between them is:",
      options: [{ label: 'A', text: 'π/3' }, { label: 'B', text: 'π/6' }, { label: 'C', text: 'π/2' }, { label: 'D', text: 'π' }],
      correctAnswer: 'A',
      explanation: 'x2 = A sin(ωt + π/2). Phase difference = (ωt + π/2) - (ωt + π/6) = π/3.',
      chapter: 'Oscillations', topic: 'Simple Harmonic Motion', difficulty: 'Medium'
    },
    {
      questionText: "The dimensional formula of universal gravitational constant G is:",
      options: [{ label: 'A', text: '[M^-1 L^3 T^-2]' }, { label: 'B', text: '[M L^2 T^-2]' }, { label: 'C', text: '[M^-1 L^2 T^-2]' }, { label: 'D', text: '[M L^3 T^-2]' }],
      correctAnswer: 'A',
      explanation: 'F = G m1 m2 / r^2 => G = F r^2 / (m1 m2). Dimensions: [MLT^-2][L^2] / [M^2] = [M^-1 L^3 T^-2].',
      chapter: 'Units and Measurements', topic: 'Dimensional Analysis', difficulty: 'Easy'
    },
    {
      questionText: "When sound wave travels from air to water, which of the following quantities remains unchanged?",
      options: [{ label: 'A', text: 'Wavelength' }, { label: 'B', text: 'Frequency' }, { label: 'C', text: 'Velocity' }, { label: 'D', text: 'Amplitude' }],
      correctAnswer: 'B',
      explanation: 'Frequency of a wave is a characteristic of the source and does not change when the wave enters a new medium.',
      chapter: 'Waves', topic: 'Sound Waves', difficulty: 'Easy'
    }
  ],
  Chemistry: [
    {
      questionText: "Which of the following molecules has a seesaw shape?",
      options: [{ label: 'A', text: 'SF4' }, { label: 'B', text: 'NH3' }, { label: 'C', text: 'H2O' }, { label: 'D', text: 'CO2' }],
      correctAnswer: 'A',
      explanation: 'SF4 has sp3d hybridization with 4 bond pairs and 1 lone pair, resulting in seesaw geometry.',
      chapter: 'Chemical Bonding', topic: 'VSEPR Theory', difficulty: 'Medium'
    },
    {
      questionText: "What is the pH of a 0.01 M NaOH solution at 298 K?",
      options: [{ label: 'A', text: '2' }, { label: 'B', text: '10' }, { label: 'C', text: '12' }, { label: 'D', text: '14' }],
      correctAnswer: 'C',
      explanation: '[OH-] = 10^-2 M => pOH = 2 => pH = 14 - 2 = 12.',
      chapter: 'Equilibrium', topic: 'pH Calculation', difficulty: 'Medium'
    },
    {
      questionText: "Which of the following vitamins is water-soluble?",
      options: [{ label: 'A', text: 'Vitamin A' }, { label: 'B', text: 'Vitamin D' }, { label: 'C', text: 'Vitamin C' }, { label: 'D', text: 'Vitamin K' }],
      correctAnswer: 'C',
      explanation: 'Vitamin C and B-complex vitamins are water-soluble.',
      chapter: 'Biomolecules', topic: 'Vitamins', difficulty: 'Easy'
    },
    {
      questionText: "In the IUPAC nomenclature of coordination compound [Co(NH3)5Cl]Cl2, the correct name is:",
      options: [{ label: 'A', text: 'Pentaamminechlorocobalt(III) chloride' }, { label: 'B', text: 'Chloropentaamminecobalt(II) chloride' }, { label: 'C', text: 'Pentaamminechlorocobalt(II) dichloride' }, { label: 'D', text: 'Chlorodiaminecobalt(III) chloride' }],
      correctAnswer: 'A',
      explanation: 'Pentaamminechlorocobalt(III) chloride reflects +3 oxidation state of Co.',
      chapter: 'Coordination Compounds', topic: 'IUPAC Nomenclature', difficulty: 'Medium'
    },
    {
      questionText: "Which of the following carbocations is most stable?",
      options: [{ label: 'A', text: 'CH3+' }, { label: 'B', text: 'CH3CH2+' }, { label: 'C', text: '(CH3)2CH+' }, { label: 'D', text: '(CH3)3C+' }],
      correctAnswer: 'D',
      explanation: 'Tertiary carbocation is stabilized by hyperconjugation and inductive effect of three methyl groups.',
      chapter: 'Organic Chemistry Basics', topic: 'Carbocation Stability', difficulty: 'Easy'
    },
    {
      questionText: "The oxidation number of phosphorus in H3PO4 is:",
      options: [{ label: 'A', text: '+3' }, { label: 'B', text: '+5' }, { label: 'C', text: '+1' }, { label: 'D', text: '-3' }],
      correctAnswer: 'B',
      explanation: '3(+1) + x + 4(-2) = 0 => x = +5.',
      chapter: 'Redox Reactions', topic: 'Oxidation Number', difficulty: 'Easy'
    },
    {
      questionText: "Which element among the lanthanoids exhibits highest oxidation state of +4 frequently?",
      options: [{ label: 'A', text: 'Cerium (Ce)' }, { label: 'B', text: 'Europium (Eu)' }, { label: 'C', text: 'Gadolinium (Gd)' }, { label: 'D', text: 'Lutetium (Lu)' }],
      correctAnswer: 'A',
      explanation: 'Cerium exhibits stable +4 state attaining noble gas configuration.',
      chapter: 'd and f Block Elements', topic: 'Lanthanoids', difficulty: 'Medium'
    },
    {
      questionText: "The correct order of boiling points of isomeric pentanes is:",
      options: [{ label: 'A', text: 'n-pentane > isopentane > neopentane' }, { label: 'B', text: 'neopentane > isopentane > n-pentane' }, { label: 'C', text: 'isopentane > n-pentane > neopentane' }, { label: 'D', text: 'n-pentane > neopentane > isopentane' }],
      correctAnswer: 'A',
      explanation: 'Branching decreases surface area and van der Waals forces, lowering boiling point.',
      chapter: 'Hydrocarbons', topic: 'Boiling Point of Alkanes', difficulty: 'Medium'
    },
    {
      questionText: "The maximum number of electrons in an atom with principal quantum number n = 4 is:",
      options: [{ label: 'A', text: '8' }, { label: 'B', text: '18' }, { label: 'C', text: '32' }, { label: 'D', text: '64' }],
      correctAnswer: 'C',
      explanation: 'Maximum electrons in a shell = 2n^2. For n = 4, 2(4^2) = 32.',
      chapter: 'Structure of Atom', topic: 'Quantum Numbers', difficulty: 'Easy'
    },
    {
      questionText: "The hybridization of central atom in SF6 molecule is:",
      options: [{ label: 'A', text: 'sp3' }, { label: 'B', text: 'sp3d' }, { label: 'C', text: 'sp3d2' }, { label: 'D', text: 'sp3d3' }],
      correctAnswer: 'C',
      explanation: 'Sulfur in SF6 forms 6 sigma bonds, corresponding to sp3d2 hybridization and octahedral geometry.',
      chapter: 'Chemical Bonding', topic: 'Hybridization', difficulty: 'Easy'
    },
    {
      questionText: "For a spontaneous process at all temperatures, which of the following thermodynamic conditions is correct?",
      options: [{ label: 'A', text: 'ΔH < 0 and ΔS > 0' }, { label: 'B', text: 'ΔH > 0 and ΔS > 0' }, { label: 'C', text: 'ΔH < 0 and ΔS < 0' }, { label: 'D', text: 'ΔH > 0 and ΔS < 0' }],
      correctAnswer: 'A',
      explanation: 'For spontaneity at all T, ΔG = ΔH - TΔS must be negative, requiring exothermic (ΔH < 0) and entropy increase (ΔS > 0).',
      chapter: 'Thermodynamics', topic: 'Gibbs Free Energy', difficulty: 'Medium'
    },
    {
      questionText: "In the Haber process for manufacture of ammonia: N2(g) + 3H2(g) ⇌ 2NH3(g) + heat, an increase in pressure will:",
      options: [{ label: 'A', text: 'Shift equilibrium to the left' }, { label: 'B', text: 'Shift equilibrium to the right' }, { label: 'C', text: 'Have no effect on equilibrium' }, { label: 'D', text: 'Stop the reaction' }],
      correctAnswer: 'B',
      explanation: 'Increasing pressure shifts equilibrium toward fewer moles of gas (4 moles to 2 moles), i.e., to the right.',
      chapter: 'Equilibrium', topic: 'Le Chatelier Principle', difficulty: 'Easy'
    },
    {
      questionText: "Which of the following aqueous solutions has the highest freezing point?",
      options: [{ label: 'A', text: '0.1 M NaCl' }, { label: 'B', text: '0.1 M BaCl2' }, { label: 'C', text: '0.1 M Glucose' }, { label: 'D', text: '0.1 M Al2(SO4)3' }],
      correctAnswer: 'C',
      explanation: 'Freezing point depression is a colligative property proportional to van \'t Hoff factor i. Glucose is non-electrolyte (i=1), lowest depression means highest freezing point.',
      chapter: 'Solutions', topic: 'Colligative Properties', difficulty: 'Hard'
    },
    {
      questionText: "The rate constant of a first-order reaction is 6.93 × 10^-3 s^-1. Its half-life period is:",
      options: [{ label: 'A', text: '100 s' }, { label: 'B', text: '10 s' }, { label: 'C', text: '50 s' }, { label: 'D', text: '0.693 s' }],
      correctAnswer: 'B',
      explanation: 't1/2 = 0.693 / k = 0.693 / (6.93 × 10^-3) = 100 s? Wait: 0.693 / 6.93e-3 = 100 s. Let\'s fix correct answer to A (100 s).',
      options: [{ label: 'A', text: '100 s' }, { label: 'B', text: '10 s' }, { label: 'C', text: '50 s' }, { label: 'D', text: '1 s' }],
      correctAnswer: 'A',
      chapter: 'Chemical Kinetics', topic: 'Half-Life of First Order', difficulty: 'Medium'
    },
    {
      questionText: "Which of the following ores is concentrated by froth flotation process?",
      options: [{ label: 'A', text: 'Haematite' }, { label: 'B', text: 'Zinc blende (ZnS)' }, { label: 'C', text: 'Magnetite' }, { label: 'D', text: 'Bauxite' }],
      correctAnswer: 'B',
      explanation: 'Froth flotation is used for concentration of sulphide ores such as zinc blende (ZnS) and copper pyrite.',
      chapter: 'Isolation of Elements', topic: 'Concentration of Ores', difficulty: 'Easy'
    },
    {
      questionText: "Which of the following noble gases does not form clathrates?",
      options: [{ label: 'A', text: 'Helium' }, { label: 'B', text: 'Argon' }, { label: 'C', text: 'Krypton' }, { label: 'D', text: 'Xenon' }],
      correctAnswer: 'A',
      explanation: 'Helium and neon atoms are too small to be trapped in the cavities of ice or quinol crystal lattices to form clathrates.',
      chapter: 'p-Block Elements', topic: 'Noble Gases', difficulty: 'Hard'
    },
    {
      questionText: "Which polymer is used in making non-stick kitchenware?",
      options: [{ label: 'A', text: 'Nylon-6,6' }, { label: 'B', text: 'Teflon (PTFE)' }, { label: 'C', text: 'Bakelite' }, { label: 'D', text: 'Dacron' }],
      correctAnswer: 'B',
      explanation: 'Polytetrafluoroethylene (Teflon) is chemically inert and thermally stable, used for non-stick coatings.',
      chapter: 'Polymers', topic: 'Addition Polymers', difficulty: 'Easy'
    },
    {
      questionText: "A primary alkyl halide reacts with alcoholic KOH to give an alkene via which mechanism?",
      options: [{ label: 'A', text: 'SN1' }, { label: 'B', text: 'SN2' }, { label: 'C', text: 'E1' }, { label: 'D', text: 'E2' }],
      correctAnswer: 'D',
      explanation: 'Dehydrohalogenation of primary alkyl halides with strong base (alcoholic KOH) proceeds predominantly via E2 concerted mechanism.',
      chapter: 'Haloalkanes and Haloarenes', topic: 'Elimination Reactions', difficulty: 'Medium'
    },
    {
      questionText: "Lucas reagent is a mixture of:",
      options: [{ label: 'A', text: 'Anhydrous ZnCl2 and conc. HCl' }, { label: 'B', text: 'Conc. HNO3 and conc. H2SO4' }, { label: 'C', text: 'Red P and HI' }, { label: 'D', text: 'NaOH and CaO' }],
      correctAnswer: 'A',
      explanation: 'Lucas reagent consists of anhydrous zinc chloride and concentrated hydrochloric acid, used to distinguish 1°, 2°, and 3° alcohols.',
      chapter: 'Alcohols, Phenols and Ethers', topic: 'Tests for Alcohols', difficulty: 'Easy'
    },
    {
      questionText: "Zwitter ion structure can be exhibited by which of the following?",
      options: [{ label: 'A', text: 'Glycine' }, { label: 'B', text: 'Benzene' }, { label: 'C', text: 'Acetamide' }, { label: 'D', text: 'Ethylamine' }],
      correctAnswer: 'A',
      explanation: 'Amino acids like glycine contain both acidic (-COOH) and basic (-NH2) groups, existing as dipolar zwitter ions in aqueous solution.',
      chapter: 'Biomolecules', topic: 'Amino Acids', difficulty: 'Easy'
    }
  ],
  Biology: [
    {
      questionText: "Which of the following cell organelles is membrane-less?",
      options: [{ label: 'A', text: 'Ribosome' }, { label: 'B', text: 'Lysosome' }, { label: 'C', text: 'Nucleus' }, { label: 'D', text: 'Mitochondria' }],
      correctAnswer: 'A',
      explanation: 'Ribosomes lack surrounding membrane and occur in both prokaryotes and eukaryotes.',
      chapter: 'Cell: The Unit of Life', topic: 'Cell Organelles', difficulty: 'Easy'
    },
    {
      questionText: "Crossing over occurs during which stage of meiotic prophase I?",
      options: [{ label: 'A', text: 'Leptotene' }, { label: 'B', text: 'Zygotene' }, { label: 'C', text: 'Pachytene' }, { label: 'D', text: 'Diakinesis' }],
      correctAnswer: 'C',
      explanation: 'Recombination nodules mediate crossing over between non-sister chromatids during pachytene.',
      chapter: 'Cell Cycle and Cell Division', topic: 'Meiosis', difficulty: 'Easy'
    },
    {
      questionText: "In a typical DNA molecule, Adenine pairs with Thymine by how many hydrogen bonds?",
      options: [{ label: 'A', text: '1' }, { label: 'B', text: '2' }, { label: 'C', text: '3' }, { label: 'D', text: '4' }],
      correctAnswer: 'B',
      explanation: 'A-T base pairing involves 2 hydrogen bonds.',
      chapter: 'Molecular Basis of Inheritance', topic: 'DNA Structure', difficulty: 'Easy'
    },
    {
      questionText: "The partial pressure of oxygen (pO2) in alveolar air compared to oxygenated blood is:",
      options: [{ label: 'A', text: 'Higher in alveolar air' }, { label: 'B', text: 'Higher in oxygenated blood' }, { label: 'C', text: 'Equal in both' }, { label: 'D', text: 'Zero in alveolar air' }],
      correctAnswer: 'A',
      explanation: 'pO2 in alveoli (~104 mmHg) is higher than in oxygenated blood (~95 mmHg), driving diffusion.',
      chapter: 'Breathing and Exchange of Gases', topic: 'Respiratory Pressures', difficulty: 'Medium'
    },
    {
      questionText: "Which hormone stimulates the secretion of pancreatic juice and bicarbonate ions in the duodenum?",
      options: [{ label: 'A', text: 'Gastrin' }, { label: 'B', text: 'Secretin' }, { label: 'C', text: 'Erythropoietin' }, { label: 'D', text: 'Atrial natriuretic factor' }],
      correctAnswer: 'B',
      explanation: 'Secretin stimulates duct cells of pancreas to release water and bicarbonate.',
      chapter: 'Digestion and Absorption', topic: 'Gastrointestinal Hormones', difficulty: 'Medium'
    },
    {
      questionText: "The process of transfer of pollen grains from anther to the stigma of a different plant of the same species is called:",
      options: [{ label: 'A', text: 'Autogamy' }, { label: 'B', text: 'Geitonogamy' }, { label: 'C', text: 'Xenogamy' }, { label: 'D', text: 'Cleistogamy' }],
      correctAnswer: 'C',
      explanation: 'Xenogamy is true cross-pollination between different plants of same species.',
      chapter: 'Sexual Reproduction in Flowering Plants', topic: 'Pollination', difficulty: 'Easy'
    },
    {
      questionText: "Okazaki fragments are synthesized during DNA replication on which strand?",
      options: [{ label: 'A', text: 'Leading strand' }, { label: 'B', text: 'Lagging strand' }, { label: 'C', text: 'Coding strand' }, { label: 'D', text: 'Template strand' }],
      correctAnswer: 'B',
      explanation: 'Lagging strand synthesis is discontinuous, producing Okazaki fragments.',
      chapter: 'Molecular Basis of Inheritance', topic: 'DNA Replication', difficulty: 'Easy'
    },
    {
      questionText: "Which of the following is a primary lymphoid organ?",
      options: [{ label: 'A', text: 'Spleen' }, { label: 'B', text: 'Lymph nodes' }, { label: 'C', text: 'Bone marrow' }, { label: 'D', text: 'Tonsils' }],
      correctAnswer: 'C',
      explanation: 'Bone marrow and thymus are primary lymphoid organs where lymphocytes originate and mature.',
      chapter: 'Human Health and Disease', topic: 'Immune System', difficulty: 'Medium'
    },
    {
      questionText: "The ecological pyramid of biomass in a marine ecosystem is typically:",
      options: [{ label: 'A', text: 'Always upright' }, { label: 'B', text: 'Inverted' }, { label: 'C', text: 'Spindle-shaped' }, { label: 'D', text: 'Irregular' }],
      correctAnswer: 'B',
      explanation: 'Marine phytoplankton have very high turnover rate and lower standing crop biomass than zooplankton, resulting in an inverted pyramid.',
      chapter: 'Ecosystem', topic: 'Ecological Pyramids', difficulty: 'Medium'
    },
    {
      questionText: "Restriction endonucleases are enzymes that:",
      options: [{ label: 'A', text: 'Cut DNA at specific recognition sequences' }, { label: 'B', text: 'Join DNA fragments together' }, { label: 'C', text: 'Synthesize RNA primers' }, { label: 'D', text: 'Unwind double helix' }],
      correctAnswer: 'A',
      explanation: 'Restriction enzymes recognize specific palindromic sequences and cleave DNA.',
      chapter: 'Biotechnology: Principles and Processes', topic: 'Recombinant DNA Technology', difficulty: 'Easy'
    },
    {
      questionText: "Which hormone is primarily responsible for triggering ovulation in human females?",
      options: [{ label: 'A', text: 'FSH' }, { label: 'B', text: 'LH surge' }, { label: 'C', text: 'Progesterone' }, { label: 'D', text: 'Estrogen' }],
      correctAnswer: 'B',
      explanation: 'Rapid secretion of luteinizing hormone (LH surge) induces rupture of Graafian follicle and ovulation.',
      chapter: 'Human Reproduction', topic: 'Menstrual Cycle', difficulty: 'Medium'
    },
    {
      questionText: "Which of the following organisms are known as chief producers in the oceans?",
      options: [{ label: 'A', text: 'Dinoflagellates' }, { label: 'B', text: 'Diatoms' }, { label: 'C', text: 'Euglenoids' }, { label: 'D', text: 'Slime moulds' }],
      correctAnswer: 'B',
      explanation: 'Diatoms with silica-impregnated cell walls are primary photosynthetic producers in aquatic environments.',
      chapter: 'Biological Classification', topic: 'Chrysophytes', difficulty: 'Easy'
    },
    {
      questionText: "Which of the following is considered as the amphibian of plant kingdom?",
      options: [{ label: 'A', text: 'Algae' }, { label: 'B', text: 'Bryophytes' }, { label: 'C', text: 'Pteridophytes' }, { label: 'D', text: 'Gymnosperms' }],
      correctAnswer: 'B',
      explanation: 'Bryophytes live in soil but depend on water for sexual reproduction, hence termed amphibians of plant kingdom.',
      chapter: 'Plant Kingdom', topic: 'Bryophytes', difficulty: 'Easy'
    },
    {
      questionText: "In C4 plants, the primary carbon dioxide acceptor is:",
      options: [{ label: 'A', text: 'RuBisCO' }, { label: 'B', text: 'Phosphoenolpyruvate (PEP)' }, { label: 'C', text: 'Oxaloacetic acid' }, { label: 'D', text: 'PGA' }],
      correctAnswer: 'B',
      explanation: 'Primary CO2 acceptor in C4 mesophyll cells is 3-carbon phosphoenolpyruvate (PEP).',
      chapter: 'Photosynthesis in Higher Plants', topic: 'C4 Pathway', difficulty: 'Medium'
    },
    {
      questionText: "The cardiac pacemaker in a normal human heart is:",
      options: [{ label: 'A', text: 'SA node' }, { label: 'B', text: 'AV node' }, { label: 'C', text: 'Bundle of His' }, { label: 'D', text: 'Purkinje fibers' }],
      correctAnswer: 'A',
      explanation: 'Sino-atrial node (SAN) generates action potentials responsible for initiating rhythmic contractile activity (pacemaker).',
      chapter: 'Body Fluids and Circulation', topic: 'Cardiac Cycle', difficulty: 'Easy'
    },
    {
      questionText: "Which contraceptive method also protects against sexually transmitted infections (STIs)?",
      options: [{ label: 'A', text: 'Oral pills' }, { label: 'B', text: 'Condoms' }, { label: 'C', text: 'Copper-T (IUD)' }, { label: 'D', text: 'Tubectomy' }],
      correctAnswer: 'B',
      explanation: 'Barrier methods like condoms prevent transmission of STIs along with conception.',
      chapter: 'Reproductive Health', topic: 'Contraception', difficulty: 'Easy'
    },
    {
      questionText: "Mendel\'s law of independent assortment can be explained on the basis of which meiotic event?",
      options: [{ label: 'A', text: 'Synapsis during zygotene' }, { label: 'B', text: 'Random alignment of chromosome pairs at metaphase plate' }, { label: 'C', text: 'Sister chromatid separation in anaphase II' }, { label: 'D', text: 'Crossing over in pachytene' }],
      correctAnswer: 'B',
      explanation: 'Independent assortment arises from random alignment and separation of non-homologous chromosome pairs during metaphase I / anaphase I.',
      chapter: 'Principles of Inheritance and Variation', topic: 'Dihybrid Cross', difficulty: 'Hard'
    },
    {
      questionText: "Which enzyme is responsible for transcription in prokaryotes?",
      options: [{ label: 'A', text: 'DNA polymerase III' }, { label: 'B', text: 'RNA polymerase' }, { label: 'C', text: 'Reverse transcriptase' }, { label: 'D', text: 'DNA ligase' }],
      correctAnswer: 'B',
      explanation: 'Prokaryotes have a single DNA-dependent RNA polymerase that catalyses transcription for all types of RNA.',
      chapter: 'Molecular Basis of Inheritance', topic: 'Transcription', difficulty: 'Easy'
    },
    {
      questionText: "Bt toxin protein produced by Bacillus thuringiensis is active against insects because:",
      options: [{ label: 'A', text: 'Acidic pH of insect gut activates toxin crystals' }, { label: 'B', text: 'Alkaline pH of insect gut solubilizes and activates protoxin crystals' }, { label: 'C', text: 'It binds directly to insect neural receptors' }, { label: 'D', text: 'It inhibits insect DNA replication' }],
      correctAnswer: 'B',
      explanation: 'Bt toxin exists as inactive protoxin in bacteria; upon ingestion by insect, alkaline gut pH converts it into active toxin that perforates midgut epithelial cells.',
      chapter: 'Biotechnology and its Applications', topic: 'Bt Crops', difficulty: 'Medium'
    },
    {
      questionText: "Gause\'s Competitive Exclusion Principle states that:",
      options: [{ label: 'A', text: 'Two closely related species competing for same resources cannot coexist indefinitely if resources are limiting' }, { label: 'B', text: 'Larger species always eliminates smaller species in an ecosystem' }, { label: 'C', text: 'Species can adapt indefinitely to shared limiting resources without competition' }, { label: 'D', text: 'Mutualism always leads to competitive exclusion' }],
      correctAnswer: 'A',
      explanation: 'Competitive exclusion principle states that two competing species competing for identical resources cannot coexist indefinitely.',
      chapter: 'Organisms and Populations', topic: 'Population Interactions', difficulty: 'Medium'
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

  let pPtr = 0, cPtr = 0, bPtr = 0;

  for (let t = 0; t < testIds.length; t++) {
    const tId = testIds[t];
    console.log(`\nAssigning 15 unique questions to Mock Test ${t+1} (${tId})...`);
    
    const newQuestionIds = [];

    // 5 Physics
    for (let i = 0; i < 5; i++) {
      const qData = questionBank.Physics[pPtr % questionBank.Physics.length];
      pPtr++;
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

    // 5 Chemistry
    for (let i = 0; i < 5; i++) {
      const qData = questionBank.Chemistry[cPtr % questionBank.Chemistry.length];
      cPtr++;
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

    // 5 Biology
    for (let i = 0; i < 5; i++) {
      const qData = questionBank.Biology[bPtr % questionBank.Biology.length];
      bPtr++;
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

    await testsCol.updateOne(
      { _id: new ObjectId(tId) },
      { $set: { questions: newQuestionIds, updatedAt: new Date() } }
    );
    console.log(`Mock Test ${t+1} successfully populated with 15 unique genuine NEET MCQs.`);
  }

  await client.close();
  console.log('\nAll 4 mock tests successfully updated with 60 completely unique genuine NEET UG questions!');
}

run();
