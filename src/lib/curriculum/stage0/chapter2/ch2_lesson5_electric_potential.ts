import { CurriculumLesson } from '../../types';

export const LESSON_5_ELECTRIC_POTENTIAL: CurriculumLesson = {
  id: 'ch2-electric-potential',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Electric Potential: Potential Energy per Unit Charge and Reference Nodes',
  shortDescription: 'Master electric potential: physical definition V = W/q, the Volt (1 V = 1 J/C), scalar field properties, datum reference ground (0V), and potential at a point.',
  estimatedMinutes: 28,
  learningObjectives: [
    'Define electric potential at a point as the work required per unit positive charge to bring it from an infinite/datum reference to that point: V = W/q.',
    'Explain the physical meaning of the Volt: 1 Volt = 1 Joule per Coulomb (1 V = 1 J/C).',
    'Demonstrate why electric potential is a scalar field, simplifying multidimensional circuit calculations.',
    'Select and define a circuit reference node (Ground / Datum, 0 V) and calculate single-node potentials relative to ground.',
    'Distinguish electric potential at a single node (V_A) from electric potential difference across two nodes (V_AB = V_A - V_B).'
  ],
  prerequisites: ['ch2-charge-circuit-quantity', 'ch1-electric-field'],
  whyItMatters: 'Electric potential provides the absolute coordinate system for circuit analysis. Nodal analysis—the core algorithmic engine inside SPICE simulators—solves circuits exclusively by determining the electric potential at every circuit node relative to a designated ground reference.',
  intuitionAnalogy: 'Think of electric potential like gravitational elevation (height above sea level) in a mountainous landscape. Sea level is arbitrarily chosen as 0 meters elevation (Datum / Ground). A hilltop at +1000 meters has high gravitational potential; water naturally flows downhill from higher elevation to lower elevation. Similarly, a circuit node at +5.0 V has high electrical potential; positive charges naturally flow toward lower potential nodes (0 V ground).',
  microscopicPhysics: 'An electric field \\vec{E} exerts a conservative electrostatic force \\vec{F} = q\\vec{E} on a charge q. The work done by an external agent moving a test charge q from reference point \\vec{r}_{\\text{ref}} to target point \\vec{r} without changing kinetic energy is W = -\\int_{\\vec{r}_{\\text{ref}}}^{\\vec{r}} q\\vec{E} \\cdot d\\vec{\\ell}. Electric potential V(\\vec{r}) is this work normalized per unit charge: V(\\vec{r}) = -\\int_{\\vec{r}_{\\text{ref}}}^{\\vec{r}} \\vec{E} \\cdot d\\vec{\\ell}. Because electrostatic fields are conservative (\\nabla \\times \\vec{E} = 0), this line integral is completely independent of the spatial path taken.',
  formalDefinition: 'Electric potential (symbol V or \\phi) at a point in an electric field is the electric potential energy per unit charge at that point: V = \\frac{E_p}{q} = \\frac{W}{q}. Its SI unit is the Volt (V), defined as one Joule per Coulomb (1 V = 1 J/C).',
  coreTheory: 'Key Principles of Electric Potential:\n1. Potential Definition:\n   V = \\frac{W}{q} \\quad \\Longleftrightarrow \\quad W = q \\cdot V\n   1 \\text{ Volt} = 1 \\text{ Joule per Coulomb} (1 \\text{ V} = 1 \\text{ J/C}).\n2. The Reference Node (Ground / Datum = 0 V):\n   Electric potential cannot be measured in absolute terms without defining a reference zero-point. In electronics, the common return path, metal chassis, or power supply negative terminal is assigned as Datum Ground (V_GND = 0.00 V).\n3. Node Potential vs Potential Difference:\n   - Node Potential V_A: The potential at node A relative to ground (V_A = V_A - V_{\\text{GND}}).\n   - Potential Difference V_{AB}: The difference in potential between two arbitrary nodes A and B:\n     V_{AB} = V_A - V_B = -V_{BA}\n4. Scalar Superposition:\n   Unlike electric fields (which are 3D vector fields requiring trigonometry), electric potential is a simple scalar number (can be positive, negative, or zero). The total potential at any node from multiple sources is simply the algebraic sum of individual contributions.',
  mathematicalModel: [
    {
      id: 'eq-electric-potential',
      name: 'Electric Potential Formula',
      latex: 'V = \\frac{W}{q}',
      plain: 'V = W / q',
      variables: [
        { symbol: 'V', meaning: 'Electric Potential', unit: 'Volts (V = J/C)' },
        { symbol: 'W', meaning: 'Work / Electric Potential Energy', unit: 'Joules (J)' },
        { symbol: 'q', meaning: 'Electric Charge', unit: 'Coulombs (C)' }
      ],
      workedSubstitution: 'W = 24.0 J, q = 2.0 C => V = 24.0 J / 2.0 C = 12.0 Volts',
      result: '12.0 V',
      calculatorFormulaId: 'electric_potential_definition'
    },
    {
      id: 'eq-node-potential-difference',
      name: 'Two-Node Potential Difference',
      latex: 'V_{AB} = V_A - V_B',
      plain: 'V_AB = V_A - V_B',
      variables: [
        { symbol: 'V_{AB}', meaning: 'Potential Difference of Node A with respect to Node B', unit: 'Volts (V)' },
        { symbol: 'V_A', meaning: 'Potential at Node A (relative to Ground)', unit: 'Volts (V)' },
        { symbol: 'V_B', meaning: 'Potential at Node B (relative to Ground)', unit: 'Volts (V)' }
      ],
      workedSubstitution: 'V_A = +9.0 V, V_B = +3.3 V => V_AB = 9.0 V - 3.3 V = +5.7 V (Node A is 5.7 V higher than Node B)',
      result: '+5.7 V'
    }
  ],
  derivationSteps: [
    'Electrostatic force on charge q is F = q·E.',
    'Work done moving charge against the field through displacement dl is dW = -F · dl = -q(E · dl).',
    'Total work moving from reference ground (r_0) to point r is W = -q ∫_{r_0}^{r} E · dl.',
    'Dividing by test charge q gives electric potential: V(r) = W/q = -∫_{r_0}^{r} E · dl.',
    'For two points A and B, V_A - V_B = -∫_{B}^{A} E · dl = V_{AB}.'
  ],
  assumptions: [
    'Static or quasi-static electromagnetic fields (Faraday time-varying magnetic induction curl E = -dB/dt is zero or confined to localized components).',
    'Reference node potential is strictly defined as V = 0 V.'
  ],
  workedExample: {
    problemStatement: 'In a dual-rail power supply circuit for an operational amplifier, node A is connected to the +15.0 V positive rail, node B is connected to the -15.0 V negative rail, and node C is connected to the +5.0 V digital logic rail, all measured relative to the central system ground (Node GND = 0.0 V).\n(a) Calculate the potential difference V_AB across the entire op-amp power rails.\n(b) Calculate the potential difference V_BC between the digital logic rail and negative rail.\n(c) Calculate the work W done when an electron (q = -1.602 × 10⁻¹⁹ C) moves from node B (-15 V) to node A (+15 V).',
    givenValues: {
      'Node A Potential (V_A)': '+15.0 V',
      'Node B Potential (V_B)': '-15.0 V',
      'Node C Potential (V_C)': '+5.0 V',
      'Ground Reference': '0.0 V',
      'Electron Charge (q)': '-1.602 x 10^-19 C'
    },
    stepByStepSolution: [
      'Step 1: Calculate V_AB = V_A - V_B = (+15.0 V) - (-15.0 V) = +15.0 + 15.0 = +30.0 V.',
      'Step 2: Calculate V_BC = V_B - V_C = (-15.0 V) - (+5.0 V) = -20.0 V (Node B is 20 V lower than Node C).',
      'Step 3: Calculate work done on electron moving from B to A: W = q * (V_A - V_B) = (-1.602 x 10^-19 C) * (+30.0 V) = -4.806 x 10^-18 Joules (or +30.0 eV kinetic energy gained by electron acceleration).'
    ],
    finalAnswer: 'V_AB = +30.0 V; V_BC = -20.0 V; Work Done = -4.81 × 10⁻¹⁸ J (Electron gains 30.0 eV of kinetic energy)'
  },
  circuitDiagram: {
    title: 'Node Potentials in a Voltage Divider Relative to Reference Ground (0V)',
    circuitId: 'ch2-node-potentials',
    type: 'SCHEMATIC',
    asciiDiagram: `  [ +12.0V Supply ] ---- (Node A: V_A = +12.0V)
                                |
                              [ R1 ] (2.0 kΩ)  --> Voltage Drop: V_R1 = V_A - V_B = +8.0V
                                |
                        (Node B: V_B = +4.0V)
                                |
                              [ R2 ] (1.0 kΩ)  --> Voltage Drop: V_R2 = V_B - V_GND = +4.0V
                                |
  [ Ground Reference ] - (Node GND: V_GND = 0.0V)`,
    diagramExplanation: {
      whatItRepresents: 'A series voltage divider establishing distinct node potentials relative to an explicit 0V ground reference.',
      keyParts: ['Power Supply Node A (+12V)', 'Resistor R1', 'Midpoint Node B (+4V)', 'Resistor R2', 'Datum Ground Node (0V)'],
      signalRelationships: 'V_A = +12V, V_B = +4V, V_GND = 0V. The potential difference across R1 is V_AB = 12 - 4 = 8V. The potential difference across R2 is V_B - 0 = 4V.',
      whatToNotice: 'Node potentials are single-subscript values (V_A, V_B) measured against Ground. Component voltages are double-subscript differences (V_AB, V_BGND).',
      commonMistake: 'Confusing the potential at a point (V_B = 4V) with the voltage drop across the upper resistor (V_R1 = 8V).'
    }
  },
  visuals: [
    {
      id: "ch2-electric-potential-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Potential at the top of the grid",
      caption: "Transmission lines carry energy at hundreds of thousands of volts. Potential is always measured against a chosen reference — for the grid, that reference is the earth itself, and every voltage quoted is a height above it.",
      photo: {
        src: "/photos/ch2-l05-transmission.jpg",
        alt: "Potential at the top of the grid",
        fileName: "High voltage transmission towers and lines.jpg",
        credit: "Stefan Andrej Shambora (St_A_Sh)",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:High_voltage_transmission_towers_and_lines.jpg",
      },
    },
    {
      id: "ch2-electric-potential-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Potential profile around a loop",
      caption: "Walk around a circuit and plot the potential: the battery is a lift, wires are level corridors, and each resistor is a staircase down. You always return to the ground floor — the sum of rises equals the sum of drops.",
      diagramId: "ch2-d-potential-profile",
    },
    {
      id: "ch2-electric-potential-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Walking the loop with a running total",
      caption: "Keep a running potential as you tour the loop: 0 at ground, 12 after the battery, 7 after the first resistor, 0 again at the end. If your total does not return to zero, you have made an arithmetic error — the loop never does.",
      diagramId: "ch2-p-loop-walk",
    },
    {
      id: "ch2-electric-potential-v5",
      kind: "DIAGRAM",
      placement: "MECHANISM",
      title: "Node potentials in a divider, with test points",
      caption: "One loop, three labelled potentials: +12.0 V at A, +4.0 V at B, 0.0 V at ground. The single-subscript numbers are heights above ground; the voltage across R1 is the two-subscript difference V_AB = 12.0 − 4.0 = 8.0 V.",
      primary: true,
      diagramId: "ch2-d-divider-potentials",
    },
    {
      id: "ch2-electric-potential-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Installing the reference itself",
      caption: "A ground rod being driven into the soil creates the physical 0 V reference for a building's wiring. Every ground-referenced measurement in this course ultimately trusts a piece of metal in the earth like this one.",
      photo: {
        src: "/photos/ch2-l05-ground-rod.jpg",
        alt: "Installing the reference itself",
        fileName: "Ground rod installation.jpg",
        credit: "Anibal Maysonet",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Ground_rod_installation.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Star Grounding: In mixed-signal circuit boards, sensitive analog circuits and noisy digital switching circuits must connect to the ground plane at a single point (star ground) to prevent digital return currents from shifting the analog 0V reference potential.',
    'Floating Measurements: If you place an oscilloscope probe ground clip on Node B (+4V) while the oscilloscope chassis is connected to mains Earth (0V), you will create a dead short circuit across R2 through the probe cable shielding.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Plug black DMM lead into COM jack and clip it securely to the circuit Reference Ground (0V node).',
      'Set DMM selector dial to DC Volts (V=).',
      'Touch the red probe to Node A to measure V_A (reads +12.00 V).',
      'Touch the red probe to Node B to measure V_B (reads +4.00 V).',
      'To verify potential difference V_AB directly, move black probe to Node B and red probe to Node A (reads +8.00 V).'
    ],
    expectedReading: 'Precise DC potentials matching theoretical nodal calculations.',
    safetyPrecautions: ['Ensure black COM lead remains connected only to safe ground potentials; never connect COM to high-voltage AC mains.']
  },
  commonMisconceptions: [
    {
      misconception: 'A single wire or isolated circuit pin has an absolute voltage independent of any other connection.',
      scientificReality: 'Voltage and electric potential have zero physical meaning without a defined reference point. A 10,000 V power line has 0 V difference relative to a bird standing on it; danger only exists relative to a different potential (such as earth ground).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Analog ADC readings jump erratically whenever digital Wi-Fi module transmits',
      probableCause: 'Ground bounce: high digital current pulses flowing through shared thin ground trace elevate the local ADC ground potential (V_GND > 0V)',
      diagnosticCheck: 'Probe analog sensor ground relative to main battery negative terminal with oscilloscope; look for 100 mV+ switching spikes',
      remedy: 'Use a solid, low-impedance copper ground plane and separate analog ground (AGND) from digital ground (DGND) with single-point star connection'
    }
  ],
  hardwareApplication: 'Nodal circuit analysis, operational amplifier dual-supply biasing, ADC reference voltage rails, and PCB ground plane design.',
  practiceQuestions: [
    {
      id: 'q-ch2-5',
      question: 'In a circuit, Node X has a potential V_X = +5.0 V and Node Y has a potential V_Y = -7.0 V, both measured relative to Ground. What is the potential difference V_XY (potential of Node X with respect to Node Y)?',
      options: [
        'V_XY = -2.0 V',
        'V_XY = +2.0 V',
        'V_XY = +12.0 V',
        'V_XY = -12.0 V'
      ],
      correctOptionIndex: 2,
      explanation: 'V_XY = V_X - V_Y = (+5.0 V) - (-7.0 V) = +5.0 + 7.0 = +12.0 Volts. Node X is 12 Volts higher than Node Y.',
      hint: 'Remember that subtracting a negative number is equivalent to adding: V_X - (-V_Y) = V_X + V_Y.',
      punjabiExplanation: '$V_{XY} = V_X - V_Y = 5.0 - (-7.0) = 5.0 + 7.0 = +12.0\\text{ V}$ ਹੁੰਦਾ ਹੈ। ਨੋਡ X, ਨੋਡ Y ਨਾਲੋਂ 12 ਵੋਲਟ ਉੱਚੇ ਪੋਟੈਂਸ਼ੀਅਲ \'ਤੇ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain the difference between electric potential at a point (V_A) and potential difference between two points (V_AB), and describe why a reference node (Ground) is mandatory.',
    rubricCriteria: [
      'States that electric potential at a point V_A is potential energy per unit charge relative to an agreed-upon 0V ground datum.',
      'Defines potential difference V_AB = V_A - V_B as the work required per unit charge to move between those two specific points.',
      'Explains that voltage is inherently differential; without defining a 0V reference, single-point potential is mathematically undefined.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage',
      pageNumber: 38,
      sectionTitle: '2.4 Voltage and Potential'
    }
  ],
  punjabiSummary: 'ਇਲੈਕਟ੍ਰਿਕ ਪੋਟੈਂਸ਼ੀਅਲ ($V = W/q$) ਪ੍ਰਤੀ ਯੂਨਿਟ ਚਾਰਜ ਦੀ ਪੋਟੈਂਸ਼ੀਅਲ ਐਨਰਜੀ ਹੈ। ਇਸਦੀ ਇਕਾਈ ਵੋਲਟ (Volt, 1 V = 1 J/C) ਹੈ। ਸਰਕਟ ਵਿੱਚ ਕਿਸੇ ਇੱਕ ਬਿੰਦੂ ਦਾ ਪੋਟੈਂਸ਼ੀਅਲ ਹਮੇਸ਼ਾ ਗਰਾਊਂਡ (0V Reference) ਦੇ ਮੁਕਾਬਲੇ ਮਾਪਿਆ ਜਾਂਦਾ ਹੈ। ਦੋ ਬਿੰਦੂਆਂ ਵਿਚਕਾਰ ਪੋਟੈਂਸ਼ੀਅਲ ਦਾ ਫਰਕ $V_{AB} = V_A - V_B$ ਹੁੰਦਾ ਹੈ।'
};
