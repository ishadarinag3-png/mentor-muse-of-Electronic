import { CurriculumLesson } from '../../types';

export const LESSON_4_COULOMBS_LAW: CurriculumLesson = {
  id: 'ch1-coulombs-law',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_1_INTRO',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 1: Nature of Electricity & Atomic Structure',
  title: "Electric Force and Coulomb's Law: Inverse-Square Interaction and Superposition",
  shortDescription: 'Master the governing law of electrostatic force: inverse-square distance dependence, medium permittivity, vector superposition, and limitations of point-charge models.',
  estimatedMinutes: 28,
  learningObjectives: [
    'State Coulomb’s Law mathematically and physically for point charges in vacuum and dielectric media.',
    'Explain the physical significance of the inverse-square law (1/r²) and permittivity ε = ε_r · ε_0.',
    'Calculate electrostatic attraction and repulsion forces using vector notation and superposition.',
    'Identify the limits of the point-charge model when dealing with continuous electronic components and high-density semiconductors.'
  ],
  prerequisites: ['ch1-electric-charge'],
  whyItMatters: 'Coulomb’s Law is the fundamental interaction underpinning all of chemistry and solid-state electronics: it holds electrons in atomic shells, binds crystal lattices together, creates the potential barrier in semiconductor p-n junctions, and causes capacitive plate attraction in MEMS sensors.',
  intuitionAnalogy: 'Think of Coulomb’s Law like gravity, but with two monumental differences: (1) Electric force can both attract (unlike charges) and repel (like charges), whereas gravity only attracts; (2) The electric force is unimaginably stronger—the electrostatic repulsion between two electrons is roughly 10⁴² times stronger than their gravitational attraction!',
  microscopicPhysics: 'In classical electrostatics, any two stationary point charges q₁ and q₂ separated by distance r in a vacuum exert an equal and opposite mutual force along the line joining their centers. The magnitude of this force is directly proportional to the product of the charges and inversely proportional to the square of the distance between them: F = (1 / 4πε₀) · (|q₁ q₂| / r²). In a material medium (such as a dielectric substrate or silicon crystal), the electric field polarizes the surrounding atoms, creating opposing bound dipoles that screen the charges, reducing the effective force by the relative permittivity (dielectric constant) ε_r: F = (1 / 4πε₀ε_r) · (|q₁ q₂| / r²). For Silicon, ε_r ≈ 11.7, reducing electrostatic binding forces by over an order of magnitude and facilitating room-temperature thermal ionization of dopants.',
  formalDefinition: 'Coulomb’s Law states that the electrostatic force F between two stationary, electrically charged point particles is directly proportional to the product of the magnitudes of charges and inversely proportional to the square of the distance between them, directed along the line joining the particles.',
  coreTheory: 'Vector Form of Coulomb’s Law:\n\\vec{F}_{12} = \\frac{1}{4 \\pi \\varepsilon_0 \\varepsilon_r} \\frac{q_1 q_2}{r^2} \\hat{r}_{12}\n\nKey Principles:\n1. Inverse-Square Behavior: Doubling the distance r quarters the force (1/4). Halving the distance quadruples the force (4x).\n2. Superposition Principle: For a system of N discrete charges, the net electrostatic force acting on a test charge q_0 is the vector sum of individual Coulomb forces: \\vec{F}_{\\text{net}} = \\sum_{i=1}^N \\vec{F}_i. Forces add linearly without cross-modulation in linear dielectric media.\n3. Model Limitations: Point-charge Coulomb’s Law strictly applies only to stationary charges whose physical radii are negligibly small compared to separation distance r. For distributed conductors (like capacitor plates, PCB copper traces, or semiconductor depletion zones), continuous charge density integrals (volume charge ρ, surface charge σ, line charge λ) or Gauss’s Law must be utilized.',
  mathematicalModel: [
    {
      id: 'eq-coulombs-law',
      name: "Coulomb's Law (Electrostatic Force)",
      latex: 'F_e = k_e \\frac{|q_1 q_2|}{r^2} = \\frac{1}{4 \\pi \\varepsilon_0 \\varepsilon_r} \\frac{|q_1 q_2|}{r^2}',
      plain: 'F_e = (1 / (4 * pi * eps_0 * eps_r)) * (|q1 * q2| / r^2)',
      variables: [
        { symbol: 'F_e', meaning: 'Electrostatic Force Magnitude', unit: 'Newtons (N)' },
        { symbol: 'q_1, q_2', meaning: 'Point Charges', unit: 'Coulombs (C)' },
        { symbol: 'r', meaning: 'Distance Between Charge Centers', unit: 'Meters (m)' },
        { symbol: '\\varepsilon_0', meaning: 'Vacuum Permittivity (8.8541878 x 10^-12)', unit: 'F/m (or C^2/(N·m^2))' },
        { symbol: '\\varepsilon_r', meaning: 'Relative Permittivity / Dielectric Constant (1.0 for vacuum)', unit: 'Dimensionless' },
        { symbol: 'k_e', meaning: 'Coulomb Constant (~8.98755 x 10^9)', unit: 'N·m^2/C^2' }
      ],
      workedSubstitution: 'q1 = 1.0 uC, q2 = -2.0 uC, r = 0.1 m, eps_r = 1.0 => F = (8.988 x 10^9) * (1e-6 * 2e-6) / (0.1)^2 = 1.798 N (Attractive)',
      result: '1.80 N',
      calculatorFormulaId: 'coulombs_law'
    }
  ],
  derivationSteps: [
    'Coulomb experimentally determined that force is proportional to charge product: F proportional to |q1 * q2|.',
    'Inverse-square distance relationship verified through torsion balance measurements: F proportional to 1/r².',
    'Combine relationships: F = k_e * |q1 * q2| / r².',
    'Define electrostatic constant in terms of free space permittivity: k_e = 1 / (4 * pi * eps_0) approx 8.98755 x 10^9 N·m²/C².',
    'For dielectric media with relative permittivity eps_r, replace eps_0 with eps = eps_0 * eps_r.'
  ],
  assumptions: [
    'Point-charge geometry (spatial dimensions of charges << separation distance r).',
    'Electrostatic conditions (stationary charges; zero magnetic induction forces).'
  ],
  workedExample: {
    problemStatement: 'In a vacuum, two tiny conductive spheres carrying charges q₁ = +4.0 µC and q₂ = -6.0 µC are separated by a distance of 5.0 cm (0.050 m). (a) Calculate the magnitude and nature (attractive/repulsive) of the electrostatic force between them. (b) If the spheres are immersed in transformer insulating oil with relative permittivity ε_r = 2.2, calculate the new electrostatic force.',
    givenValues: {
      'Charge q1': '+4.0 x 10^-6 C',
      'Charge q2': '-6.0 x 10^-6 C',
      'Distance (r)': '0.050 m (5.0 cm)',
      'Coulomb Constant (k_e)': '8.988 x 10^9 N·m^2/C^2',
      'Oil Relative Permittivity (ε_r)': '2.2'
    },
    stepByStepSolution: [
      'Step 1: In vacuum (ε_r = 1.0), calculate force magnitude: F_vacuum = k_e * (|q1 * q2|) / r².',
      'Step 2: Substitute values: F_vacuum = (8.988 x 10^9 N·m²/C²) * (4.0 x 10^-6 C * 6.0 x 10^-6 C) / (0.050 m)².',
      'Step 3: F_vacuum = (8.988 x 10^9) * (2.40 x 10^-11) / (0.0025) = 0.2157 / 0.0025 = 86.28 Newtons.',
      'Step 4: Because q₁ is positive and q₂ is negative (opposite signs), the force is ATTRACTIVE.',
      'Step 5: In dielectric oil (ε_r = 2.2), dielectric screening reduces the force: F_oil = F_vacuum / ε_r = 86.28 N / 2.2 = 39.22 Newtons.'
    ],
    finalAnswer: 'Vacuum Force = 86.3 N (Attractive); Oil Force = 39.2 N (Attractive)'
  },
  workedExamples: [
    {
      problemStatement: 'Superposition with three charges (vector addition). Two identical positive charges Q = +2.0 µC are fixed at coordinates (0, +3.0 cm) and (0, -3.0 cm). A third test charge q = +1.0 µC is placed on the x-axis at (4.0 cm, 0). Calculate the net electrostatic force on q — magnitude and direction — by resolving each Coulomb force into x and y components.',
      givenValues: {
        'Charge Q (each, at (0, ±3.0 cm))': '+2.0 x 10^-6 C',
        'Test Charge q (at (4.0 cm, 0))': '+1.0 x 10^-6 C',
        'Horizontal distance (x)': '0.040 m (4.0 cm)',
        'Vertical distance (d)': '0.030 m (3.0 cm)',
        'Coulomb Constant (k_e)': '8.988 x 10^9 N·m^2/C^2'
      },
      stepByStepSolution: [
        'Step 1: Distance from each Q to q: r = sqrt(x² + d²) = sqrt(0.040² + 0.030²) = sqrt(0.0025) = 0.050 m (a 3-4-5 triangle). Both charges are the same distance away, so both forces have the same magnitude.',
        'Step 2: Magnitude of each force: F = k_e * Q * q / r² = (8.988 x 10^9) * (2.0 x 10^-6) * (1.0 x 10^-6) / (0.050)² = (8.988 x 10^9) * (2.0 x 10^-12) / 0.0025 = 7.19 N. Because Q and q are both positive, each force is repulsive — it pushes q directly away from that Q.',
        'Step 3: Resolve each force into components. The line from each Q to q makes an angle with the x-axis where cos = x / r = 4.0 / 5.0 = 0.80 and sin = d / r = 3.0 / 5.0 = 0.60. So each force has F_x = 7.19 * 0.80 = 5.75 N and F_y = 7.19 * 0.60 = 4.31 N.',
        'Step 4: Add the y-components: the upper charge pushes q downward (F_y = -4.31 N) and the lower charge pushes q upward (F_y = +4.31 N). By symmetry they cancel exactly: F_y,net = 0 N.',
        'Step 5: Add the x-components: both push q in the +x direction, so F_x,net = 5.75 + 5.75 = 11.50 N. Check with the general formula F_x,net = 2 * k_e * Q * q * x / (x² + d²)^(3/2) = 2 * (8.988 x 10^9) * (2.0 x 10^-6) * (1.0 x 10^-6) * 0.040 / (0.0025)^(3/2) = 11.50 N — the two methods agree.'
      ],
      finalAnswer: 'Net Force = 11.5 N in the +x direction (directly away from the pair of charges, along the x-axis); F_y,net = 0 by symmetry'
    }
  ],
  circuitDiagram: {
    title: 'Coulomb Forces on Point Charges and Vector Superposition',
    circuitId: 'ch1-coulomb-vectors',
    type: 'SCHEMATIC',
    asciiDiagram: `  LIKE CHARGES REPEL:
      (+q1) <============== [ F_repulsive ]               [ F_repulsive ] ==============> (+q2)
      ------------------------------ Distance r ------------------------------
  
  UNLIKE CHARGES ATTRACT:
      (+q1) ==============> [ F_attractive ]             [ F_attractive ] <============== (-q2)
      ------------------------------ Distance r ------------------------------
  
  VECTOR SUPERPOSITION ON TEST CHARGE q0:
        (+q1)
          \\
           \\   F_1 (Repulsion from q1)
            \\  |
             V V
            (q0) ---------> F_net = F_1 + F_2
             ^
            /  F_2 (Attraction to -q2)
           /
        (-q2)`,
    diagramExplanation: {
      whatItRepresents: 'Electrostatic force vectors for like/unlike charge pairs and multi-charge vector superposition.',
      keyParts: ['Positive point charge +q1', 'Negative point charge -q2', 'Central test charge q0', 'Collinear force vectors'],
      signalRelationships: 'Collinear forces add algebraically; non-collinear forces add by standard vector vector addition (x and y components).',
      whatToNotice: 'Newton’s Third Law is always obeyed: Force on q1 is equal in magnitude and opposite in direction to force on q2.',
      commonMistake: 'Forgetting to convert centimeters or millimeters to standard SI meters before squaring r.'
    }
  },
  visuals: [
    {
      id: "ch1-coulombs-law-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Coulomb's force made visible: the gold-leaf electroscope",
      caption: "Charge the top knob and the two gold leaves — carrying the same sign of charge — push each other apart. The wider they spread, the stronger the repulsion: Coulomb's law, displayed by two strips of gold foil.",
      photo: {
        src: "/photos/ch1-l04-electroscope.jpg",
        alt: "Coulomb's force made visible: the gold-leaf electroscope",
        fileName: "Gold-leaf electroscope-2.jpg",
        credit: "Setreset and Marco Angelucci",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Gold-leaf_electroscope-2.jpg",
      },
    },
    {
      id: "ch1-coulombs-law-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Repel or attract — and how strongly",
      caption: "Like charges repel, unlike charges attract, with force F = k·q₁·q₂/r². The force on each charge is equal and opposite, and it acts along the line joining them.",
      primary: true,
      diagramId: "ch1-d-coulomb-forces",
    },
    {
      id: "ch1-coulombs-law-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The inverse-square law",
      caption: "Because the force weakens with the square of the distance, doubling the separation quarters the force and tripling it cuts the force to one ninth. This is why electrostatic effects feel strong up close and fade so quickly with distance.",
      diagramId: "ch1-p-inverse-square",
    },
    {
      id: "ch1-coulombs-law-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Coulomb's law cleaning factory air",
      caption: "Inside an industrial electrostatic precipitator, particles in exhaust gas are given a charge and then pulled sideways onto collector plates by electrostatic attraction — the same force as the electroscope, scaled up to clean a power station’s flue gas.",
      photo: {
        src: "/photos/ch1-l04-precipitator.jpg",
        alt: "Coulomb's law cleaning factory air",
        fileName: "Inside of the electrostatic precipitator.jpg",
        credit: "LukaszKatlewa",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Inside_of_the_electrostatic_precipitator.jpg",
      },
    }
  ],
  practicalInterpretation: [
    'In Micro-Electro-Mechanical Systems (MEMS), such as silicon accelerometers and micromechanical gyroscopes, Coulomb electrostatic attraction is used to actuate micro-mirrors and measure microscopic deflections down to sub-nanometer precision.',
    'In high-voltage power transformers and PCB design, dielectric oil and potting compounds (high ε_r) attenuate intense internal electric forces and prevent premature electrical flashover.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'In laboratory bench work, direct measurement of tiny microscopic Coulomb forces requires a precision torsion balance or atomic force microscope (AFM).',
      'In macroscopic circuits, we measure the consequence of Coulomb’s Law: the electrostatic potential difference (Voltage V) created across capacitor plates using a High-Impedance Electrometer / DMM.'
    ],
    expectedReading: 'Stable electrostatic potential proportional to accumulated charge Q.',
    safetyPrecautions: ['High electrostatic charges (e.g. Van de Graaff or CRT flyback stages) can deliver dangerous shock currents.']
  },
  commonMisconceptions: [
    {
      misconception: 'The force between two charged objects only depends on their charges, regardless of the surrounding medium.',
      scientificReality: 'The material medium drastically alters electrostatic force through dielectric permittivity ε_r. For example, water has ε_r ≈ 80, which reduces the Coulomb attraction between Na⁺ and Cl⁻ ions by a factor of 80, causing salt to dissolve readily.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Capacitive touch screen registers ghost touches or erratic coordinate jumps in humid environments',
      probableCause: 'Moisture on the glass surface changes the local dielectric permittivity ε_r, altering electrostatic charge coupling to the sensing electrodes',
      diagnosticCheck: 'Inspect touch controller raw mutual capacitance counts across sensor matrix',
      remedy: 'Apply hydrophobic oleophobic coating to display glass and implement firmware baseline water-rejection filtering'
    }
  ],
  hardwareApplication: 'MEMS capacitive accelerometers (smartphones/airbags), electrostatic chucks in semiconductor wafer etching, and high-voltage insulating barriers.',
  practiceQuestions: [
    {
      id: 'q-ch1-4',
      question: 'If the distance between two stationary point charges is reduced to one-third (r/3) of its initial value, by what factor does the electrostatic force between them change?',
      options: [
        'Increases by 3x',
        'Increases by 9x',
        'Decreases by 3x',
        'Decreases by 9x'
      ],
      correctOptionIndex: 1,
      explanation: 'Because Coulomb’s Law follows an inverse-square relationship F proportional to 1/r², replacing r with r/3 gives F_new = F_old / (1/3)² = 9 * F_old.',
      hint: 'Apply the inverse-square law: (1 / (1/3))² = 3² = 9.',
      punjabiExplanation: 'ਕੂਲੰਬ ਦੇ ਨਿਯਮ ਮੁਤਾਬਕ ਫੋਰਸ ਦੂਰੀ ਦੇ ਵਰਗ (Square) ਦੇ ਉਲਟ ਅਨੁਪਾਤੀ ($1/r^2$) ਹੁੰਦੀ ਹੈ। ਜੇਕਰ ਦੂਰੀ ਤੀਜਾ ਹਿੱਸਾ ($r/3$) ਕਰ ਦਿੱਤੀ ਜਾਵੇ, ਤਾਂ ਫੋਰਸ $3^2 = 9$ ਗੁਣਾ ਵੱਧ ਜਾਵੇਗੀ।'
    }
  ],
  masteryCheck: {
    prompt: 'Two identical positive point charges Q are placed at coordinates (0, +d) and (0, -d). Derive the expression for the net electrostatic force acting on a third test charge +q placed on the x-axis at coordinate (x, 0).',
    rubricCriteria: [
      'Draws/describes the symmetric geometry and resolves individual Coulomb forces into x and y components.',
      'Demonstrates that the vertical y-components cancel out by symmetry (F_y,net = 0).',
      'Derives the net horizontal force: F_x,net = 2 * (k * Q * q / (x^2 + d^2)) * (x / sqrt(x^2 + d^2)) = 2 k Q q x / (x^2 + d^2)^(3/2).'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage',
      pageNumber: 35,
      sectionTitle: '2.2 Coulomb’s Law and Electrostatic Force'
    }
  ],
  punjabiSummary: 'ਕੂਲੰਬ ਦਾ ਨਿਯਮ (Coulomb’s Law) ਦੱਸਦਾ ਹੈ ਕਿ ਦੋ ਚਾਰਜਾਂ ਵਿਚਕਾਰ ਲੱਗਣ ਵਾਲੀ ਇਲੈਕਟ੍ਰਿਕ ਫੋਰਸ ਉਹਨਾਂ ਦੇ ਚਾਰਜਾਂ ਦੇ ਗੁਣਨਫਲ ਦੇ ਸਿੱਧੇ ਅਨੁਪਾਤੀ ਅਤੇ ਉਹਨਾਂ ਵਿਚਕਾਰਲੀ ਦੂਰੀ ਦੇ ਵਰਗ ਦੇ ਉਲਟ ਅਨੁਪਾਤੀ ($F \\propto \\frac{q_1 q_2}{r^2}$) ਹੁੰਦੀ ਹੈ। ਇੱਕੋ ਜਿਹੇ ਚਾਰਜ ਇੱਕ ਦੂਜੇ ਨੂੰ ਧੱਕਦੇ ਹਨ ਅਤੇ ਉਲਟ ਚਾਰਜ ਖਿੱਚਦੇ ਹਨ।'
};
