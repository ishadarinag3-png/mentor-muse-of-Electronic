import { CurriculumLesson } from '../../types';

export const ch3_lesson10_kirchhoff_voltage_law: CurriculumLesson = {
  id: 'ch3_l10_kirchhoff_voltage_law',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 10: Kirchhoff’s Voltage Law (KVL)',
  shortDescription: 'Master Kirchhoff’s Voltage Law: physical foundation in energy conservation and conservative electric fields, loop traversal sign conventions, mesh formulation, supermesh analysis, and limitations under high-frequency electromagnetic induction.',
  estimatedMinutes: 30,
  learningObjectives: [
    'State Kirchhoff’s Voltage Law (KVL) formally as the algebraic sum of voltages around any closed loop equals zero: ∮ E · dl = 0 => ∑ V_k = 0.',
    'Explain the physical origin of KVL derived from the conservation of energy in conservative electrostatic fields.',
    'Execute flawless loop traversals using standard sign conventions (voltage rises vs voltage drops).',
    'Formulate mesh equations for planar networks and handle shared branches containing current sources via supermesh analysis.',
    'Identify the physical boundary conditions where KVL fails (presence of significant time-varying magnetic flux dΦ/dt through the loop).'
  ],
  prerequisites: ['ch2-electric-potential', 'ch2-voltage-energy-per-charge', 'ch3_l2_nodes_branches_loops', 'ch3_l4_series_circuits'],
  whyItMatters: 'KVL guarantees that energy is strictly conserved as charge moves around any circuit pathway. Along with KCL, KVL enables complete mathematical solutions for currents and voltages in any electrical network, from microchips to power grids.',
  intuitionAnalogy: 'Think of hiking on a circular mountain trail that returns to your starting campsite: you may hike up steep hills (+elevation gains) and hike down valleys (-elevation losses), but when you arrive back at your starting tent, your net change in elevation is identically ZERO. Similarly, around any closed circuit loop, total voltage rises must equal total voltage drops.',
  microscopicPhysics: 'In electrostatics and quasi-static circuit theory, the electric field is conservative, meaning it can be represented as the gradient of a scalar potential: E = -∇V. The line integral of a conservative vector field around any closed contour C is identically zero: ∮_C E · dl = 0. Therefore, when a unit charge (+1 Coulomb) travels around a closed circuit loop, the net work done on it by the electrostatic field is zero: W = q ∮ E · dl = 0 Joules.',
  formalDefinition: 'Kirchhoff’s Voltage Law (KVL) states that the algebraic sum of all potential differences (voltages) around any closed loop or mesh in an electrical network at any instant of time is identically equal to zero: ∑_{k=1}^m V_k = 0.',
  coreTheory: 'Key governing principles of KVL:\n1. Loop Traversal Sign Convention:\n   - Choose a traversal direction (clockwise or counter-clockwise).\n   - As you traverse each component, record the voltage with the sign of the terminal you ENTER FIRST.\n   - Entering (-) terminal and exiting (+) terminal = -V (Voltage Rise).\n   - Entering (+) terminal and exiting (-) terminal = +V (Voltage Drop).\n   - The algebraic sum equals zero: ∑ V_{drops} = ∑ V_{rises}.\n2. Independent Loop Count: For a planar network with B branches and N nodes, the number of independent KVL mesh equations is M = B - N + 1.\n3. Supermesh Technique: When an ideal current source is shared between two adjacent meshes, the current source branch cannot have an Ohm’s Law voltage drop assigned directly. A supermesh is created by conceptually removing the current source branch and writing one KVL equation around the combined outer boundary, complemented by an auxiliary constraint equation (I_mesh1 - I_mesh2 = I_source).\n4. Physical Limitation: Faraday’s Law states ∮ E · dl = -dΦ_B/dt. If a rapidly changing magnetic field penetrates the open area inside the loop, ∮ E · dl ≠ 0, inducing an electromotive force (EMF) that causes apparent KVL violations unless the induced voltage is explicitly modeled as a lumped series inductor.',
  mathematicalModel: [
    {
      id: 'eq-ch3-10-kvl-sum',
      name: 'Kirchhoff’s Voltage Law (Algebraic Loop Sum)',
      latex: '\\oint \\mathbf{E} \\cdot d\\mathbf{l} = 0 \\implies \\sum_{k=1}^m V_k = 0 \\iff \\sum V_{\\text{rises}} = \\sum V_{\\text{drops}}',
      plain: 'sum(V_k) = 0 <=> sum(V_rises) = sum(V_drops)',
      variables: [
        { symbol: 'V_k', meaning: 'Voltage drop/rise across component k in loop', unit: 'Volts (V)' },
        { symbol: 'm', meaning: 'Number of branches forming the closed loop', unit: 'Dimensionless Count' }
      ],
      workedSubstitution: 'Clockwise Loop: -V_s + I*R1 + I*R2 = 0 => -12V + 4V + 8V = 0 V',
      result: '0.00 Volts (Conserved)'
    },
    {
      id: 'eq-ch3-10-mesh-standard',
      name: 'Standard Mesh Current Equation',
      latex: '-V_s + I_1 R_1 + (I_1 - I_2) R_2 = 0',
      plain: '-V_s + I_1 * R_1 + (I_1 - I_2) * R_2 = 0',
      variables: [
        { symbol: 'I_1', meaning: 'Mesh 1 Circulating Current', unit: 'Amperes (A)' },
        { symbol: 'I_2', meaning: 'Mesh 2 Circulating Current', unit: 'Amperes (A)' },
        { symbol: 'R_2', meaning: 'Mutual / Shared Branch Resistor', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: '-20V + I1*(5Ω) + (I1 - I2)*(10Ω) = 0 => 15*I1 - 10*I2 = 20',
      result: '15*I1 - 10*I2 = 20 V'
    }
  ],
  derivationSteps: [
    'From Faraday’s Law of Electromagnetic Induction: ∇ × E = -∂B/∂t.',
    'Apply Stokes’ Theorem over an open surface S bounded by loop C: ∮_C E · dl = ∬_S (∇ × E) · dA = -d/dt ∬_S B · dA = -dΦ_B/dt.',
    'Under the lumped circuit discipline, magnetic flux is confined entirely within magnetic cores and shielded components, so the net magnetic flux penetrating the circuit loop area is negligible: dΦ_B/dt ≈ 0.',
    'Therefore, ∮_C E · dl = 0.',
    'Break the continuous path into segments across discrete components: ∮_C E · dl = ∑ ∫_{path_k} E · dl = ∑ (V_{start} - V_{end})_k = 0.',
    'This proves ∑_{k=1}^m V_k = 0 around any closed loop in a lumped circuit (Q.E.D.).'
  ],
  assumptions: [
    'Quasi-static conditions: time-varying magnetic flux through the loop interior is zero (dΦ/dt = 0).',
    'Components behave as idealized lumped parameters with well-defined terminal voltages.'
  ],
  workedExample: {
    problemStatement: 'Analyze the two-mesh circuit shown in the diagram. Mesh 1 is powered by V1 = 28.0 V and contains series resistor R1 = 4.0 Ω and shared resistor R2 = 6.0 Ω. Mesh 2 contains shared resistor R2 = 6.0 Ω, series resistor R3 = 8.0 Ω, and opposing voltage source V2 = 7.0 V. (a) Write the formal KVL mesh equations for Mesh 1 and Mesh 2 using clockwise mesh currents I1 and I2. (b) Solve the 2×2 linear system for mesh currents I1 and I2. (c) Calculate the actual current flowing through shared resistor R2 and the voltage drop across it. (d) Verify KVL around the outer perimeter loop.',
    givenValues: {
      'Source V1': '28.0 V',
      'Source V2': '7.0 V (Opposing)',
      'Resistor R1': '4.0 Ω',
      'Resistor R2 (Shared)': '6.0 Ω',
      'Resistor R3': '8.0 Ω'
    },
    stepByStepSolution: [
      'Step 1: Write KVL for Mesh 1 (clockwise): -V1 + I1·R1 + (I1 - I2)·R2 = 0 => -28 + 4·I1 + 6·(I1 - I2) = 0 => 10·I1 - 6·I2 = 28 (Equation 1).',
      'Step 2: Write KVL for Mesh 2 (clockwise): (I2 - I1)·R2 + I2·R3 + V2 = 0 => 6·(I2 - I1) + 8·I2 + 7 = 0 => -6·I1 + 14·I2 = -7 (Equation 2).',
      'Step 3: Solve the 2×2 system. From Eq 1: I1 = (28 + 6·I2) / 10 = 2.8 + 0.6·I2. Substitute into Eq 2: -6·(2.8 + 0.6·I2) + 14·I2 = -7 => -16.8 - 3.6·I2 + 14·I2 = -7 => 10.4·I2 = 9.8 => I2 = 9.8 / 10.4 = 0.9423 A.',
      'Step 4: Solve for I1: I1 = 2.8 + 0.6·(0.9423) = 2.8 + 0.5654 = 3.3654 A.',
      'Step 5: Calculate downward current through shared resistor R2: I_R2 = I1 - I2 = 3.3654 A - 0.9423 A = 2.4231 A.',
      'Step 6: Calculate voltage across R2: V_R2 = I_R2 · R2 = 2.4231 A · 6.0 Ω = 14.54 V.',
      'Step 7: Check KVL around outer perimeter loop (clockwise): -V1 + I1·R1 + I2·R3 + V2 = -28.0 + (3.3654 · 4) + (0.9423 · 8) + 7.0 = -28.0 + 13.46 + 7.54 + 7.0 = 0.00 V (Exact KVL balance verified!).'
    ],
    finalAnswer: 'Mesh 1 Current I1 = 3.365 A; Mesh 2 Current I2 = 0.942 A; Shared R2 Current = 2.423 A (V_R2 = 14.54 V); Outer KVL Verified = 0.00 V'
  },
  circuitDiagram: {
    title: 'Two-Mesh Network with Shared Branch and KVL Loops',
    circuitId: 'ch3-kvl-twomesh-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      [ +28V ]------+-----[ R1: 4.0 Ω ]-----+-----[ R3: 8.0 Ω ]-----+------[ +7V ]
                    |                       |                       |
                  +---+                   +---+                   +---+
             (V1) | + |              (R2) |   |              (V2) | + |
             28V  |   |              6.0Ω |   |               7V  |   |
                  | - |                   |   |                   | - |
                  +---+                   +---+                   +---+
                    |   (Clockwise Loop 1)  |   (Clockwise Loop 2)  |
                    |    I1 = 3.365 A       |    I2 = 0.942 A       |
      [ Ground 0V ]-+-----------------------+-----------------------+`,
    schematicNodes: [
      'Node 1 (Top-Left): Supply Rail +28.0V',
      'Node 2 (Top-Center): Intermediate Potential +14.54V',
      'Node 3 (Top-Right): Opposing Supply Potential +7.0V',
      'Node 0 (Bottom Rail): 0.0V Reference Ground'
    ],
    diagramExplanation: {
      whatItRepresents: 'A 2-mesh circuit demonstrating KVL loop equations, mutual branch currents (I1 - I2), and the outer perimeter loop test.',
      keyParts: ['28V Supply V1', 'Series Resistor R1 (4Ω)', 'Shared Mutual Resistor R2 (6Ω)', 'Series Resistor R3 (8Ω)', '7V Opposing Source V2', 'Ground Rail'],
      signalRelationships: 'The current through R2 is the algebraic superposition of both mesh currents: I_R2 = I1 - I2 = 2.423 A downward.',
      whatToNotice: 'Traversing the outer boundary skips the shared resistor R2 entirely, providing an independent check on numerical calculations.',
      commonMistake: 'Mishandling the sign of V2: when traversing Mesh 2 clockwise, you enter the (+) terminal of V2 first, so it is recorded as a positive voltage drop (+7V).'
    }
  },
  visuals: [
    {
      id: "ch3-l10-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "The loop that returns you: a coaster's vertical loop",
      caption: "A coaster car that completes this loop arrives back at its starting height with its energy account settled. A charge walked around a circuit loop is in the same position: rises and drops of potential must cancel exactly — Kirchhoff's voltage law.",
      photo: {
        src: "/photos/ch3-l10-coaster-loop.jpg",
        alt: "The loop that returns you: a coaster's vertical loop",
        fileName: "Loop Coaster MOMOnGA vertical loop - Yomiuriland.jpg",
        credit: "Jeremy Thompson",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Loop_Coaster_MOMOnGA_vertical_loop_-_Yomiuriland.jpg",
      },
    },
    {
      id: "ch3-l10-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Two loops, one shared branch",
      caption: "Loop 1 (28 V source, R1, R2) and Loop 2 (R2, R3, 7 V source) share the middle resistor, which therefore carries the difference of the mesh currents, 3.37 − 0.94 A. Each loop's rises and drops cancel independently — KVL holds loop by loop.",
      primary: true,
      diagramId: "ch3-d-kvl-loop",
    },
    {
      id: "ch3-l10-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Walk the loop",
      caption: "The practical technique is a walk: start at a corner, add voltage rises, subtract drops, and keep a running total. Arriving back at the start with anything but zero means a sign slipped — the walk is its own error check.",
      diagramId: "ch3-p-loop-walk",
    },
    {
      id: "ch3-l10-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "KVL in the hand: the voltmeter",
      caption: "Every KVL check on a real bench is this instrument carried from point to point around a loop, its readings tallied with signs. The meter draws almost no current, so the loop it audits is the loop as designed — measurement without disturbance.",
      photo: {
        src: "/photos/ch3-l10-voltmeter.jpg",
        alt: "KVL in the hand: the voltmeter",
        fileName: "A Voltmeter.jpg",
        credit: "Jeremyida002",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:A_Voltmeter.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'High-Speed Signal Integrity & Inductive Loops: In high-speed PCB design (DDR5, PCIe), large loop areas between signal traces and return planes capture switching magnetic fields (dΦ/dt), inducing voltage noise (ground bounce) that causes false digital triggering.',
    'Twisted-Pair Cabling (Ethernet / CAN Bus): Twisting the forward and return wires creates alternating small loop areas with opposing magnetic polarity, causing external induced EMFs to cancel out completely according to KVL (∮ E · dl = 0).'
  ],
  realWorldNonIdeal: [
    'Near strong magnetic fields (e.g. adjacent to switching power transformers or motor coils), KVL around open probe loops shows induced AC voltages (EMI pickup) proportional to loop area.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Assemble the two-mesh circuit on a breadboard.',
      'Apply 28.0V to V1 and 7.0V to V2.',
      'Set DMM to DC Volts (V=).',
      'Measure V1: Red probe on top, Black on bottom (reads +28.00 V).',
      'Measure V_R1: Red probe on Node 1, Black on Node 2 (reads +13.46 V).',
      'Measure V_R2: Red probe on Node 2, Black on Ground (reads +14.54 V).',
      'Verify Mesh 1 KVL: 28.00 V - 13.46 V - 14.54 V = 0.00 V.',
      'Measure V_R3: Red probe on Node 2, Black on Node 3 (reads +7.54 V).',
      'Verify Mesh 2 KVL: 14.54 V - 7.54 V - 7.00 V = 0.00 V.'
    ],
    expectedReading: 'Exact zero algebraic sum around Mesh 1, Mesh 2, and the outer perimeter.',
    safetyPrecautions: ['Verify DC voltage source polarities before connecting to prevent reverse current into power supply terminals.']
  },
  commonMisconceptions: [
    {
      misconception: 'KVL is a universal law that holds true under every possible physical circumstance.',
      scientificReality: 'KVL holds strictly only in quasi-static conditions where time-varying magnetic flux through the loop is zero (dΦ/dt = 0). In transformers and fast AC electromagnetic fields, ∮ E · dl = -dΦ/dt ≠ 0.'
    },
    {
      misconception: 'You must always traverse loops in a clockwise direction.',
      scientificReality: 'You can traverse in either clockwise or counter-clockwise directions; as long as you maintain consistent sign conventions throughout the loop, both yield the exact same mathematical equation (multiplying by -1).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Oscilloscope shows 60 Hz hum or high-frequency switching spikes across a circuit with no DC errors',
      probableCause: 'Oscilloscope ground lead and probe tip form a large open loop antenna capturing magnetic flux (Faraday induction)',
      diagnosticCheck: 'Disconnect the long alligator ground lead and replace it with a short spring tip ground contact directly at the test point.',
      remedy: 'Eliminating probe loop area removes induced Faraday voltage spikes.'
    },
    {
      symptom: 'Mesh equation system yields impossible negative resistance values',
      probableCause: 'Inconsistent polarity convention when setting up mutual resistor terms in mesh equations',
      diagnosticCheck: 'Verify that mutual terms (I1 - I2)·R have opposite signs in adjacent mesh equations.',
      remedy: 'Correct sign convention in matrix setup.'
    }
  ],
  hardwareApplication: 'Mesh analysis network solvers, differential signal routing (Ethernet/USB), ground loop noise mitigation, and power distribution loop inductance minimization.',
  practiceQuestions: [
    {
      id: 'q-ch3-10-1',
      question: 'A single closed loop contains a 15V battery, a 100 Ω resistor dropping 6V, a 150 Ω resistor dropping 9V, and a diode. By KVL, what is the voltage drop across the diode?',
      options: [
        '0.0 V',
        '15.0 V',
        '30.0 V',
        '1.0 V'
      ],
      correctOptionIndex: 0,
      explanation: 'By KVL: V_source - V_R1 - V_R2 - V_diode = 0 => 15V - 6V - 9V - V_diode = 0 => 0 - V_diode = 0 => V_diode = 0.0 V. Note: this is a KVL bookkeeping exercise with idealised givens — a real diode carrying the loop current that produces the 6 V and 9 V resistor drops would itself drop about 0.7 V, so with a real diode the resistor drops could not be exactly 6 V + 9 V.',
      hint: 'Apply KVL: sum of voltage drops must equal source voltage.'
    },
    {
      id: 'q-ch3-10-2',
      question: 'Under what physical condition does the simple form of Kirchhoff’s Voltage Law (∑ V = 0) break down?',
      options: [
        'When temperature exceeds 100°C',
        'When a rapidly changing magnetic flux penetrates the area enclosed by the circuit loop (dΦ/dt ≠ 0)',
        'When using high-precision metal film resistors',
        'When the battery voltage is negative'
      ],
      correctOptionIndex: 1,
      explanation: 'According to Faraday’s Law of Induction, ∮ E · dl = -dΦ_B/dt. If a time-varying magnetic field cuts through the loop, the electric field is non-conservative and the path integral does not equal zero.',
      hint: 'Recall Faraday’s Law of Induction.'
    }
  ],
  challengeProblem: {
    statement: 'A bridge circuit consists of 4 resistors arranged in a diamond: R1 (top-left) = 2 Ω, R2 (top-right) = 3 Ω, R3 (bottom-left) = 4 Ω, R4 (bottom-right) = 6 Ω, with a 5 Ω galvanometer resistor connected across the center bridge nodes. A 10.0 V DC battery is connected across the top and bottom apex nodes. (a) Is the bridge balanced? (b) Write the 3-mesh KVL equations. (c) Calculate the current flowing through the 5 Ω center detector resistor.',
    solutionHint: 'Check balance: (2)(6) = (3)(4) = 12. Because the bridge is perfectly balanced, the center bridge node potentials are identical.',
    numericalAnswer: '(a) Yes, (2·6) = (3·4); (b) 3 mesh equations; (c) Center bridge current I_det = 0.000 A.'
  },
  masteryCheck: {
    prompt: 'Derive Kirchhoff’s Voltage Law from Faraday’s Law and Maxwell’s equations. Detail the precise rules for assigning positive and negative signs when traversing a mesh.',
    rubricCriteria: [
      'Starts from ∇ × E = -∂B/∂t and applies Stokes’ theorem to get ∮ E · dl = -dΦ/dt.',
      'Explains why dΦ/dt ≈ 0 in the lumped circuit discipline.',
      'Explains the sign convention: encountering (-) to (+) is a voltage rise (-V or +V depending on convention) and (+) to (-) is a voltage drop.',
      'Shows how mutual resistor drops are expressed as (I_this_mesh - I_adjacent_mesh) · R.'
    ]
  },
  bookReferences: [
    {
      bookId: 'fundamentals-electric-circuits',
      bookTitle: 'Fundamentals of Electric Circuits',
      author: 'Charles K. Alexander & Matthew N. O. Sadiku',
      chapter: 'Chapter 2: Elementary Circuit Laws',
      pageNumber: 39,
      sectionTitle: '2.4 Kirchhoff’s Voltage Law (KVL)',
      quoteSnippet: 'Kirchhoff’s voltage law (KVL) states that the algebraic sum of all voltages around a closed path (or loop) is zero.'
    }
  ],
  punjabiSummary: 'ਕਿਰਚੌਫ ਦਾ ਵੋਲਟੇਜ ਨਿਯਮ (KVL - Kirchhoff’s Voltage Law) ਊਰਜਾ ਦੀ ਸੁਰੱਖਿਆ (Conservation of Energy) ਦੇ ਸਿਧਾਂਤ ’ਤੇ ਅਧਾਰਿਤ ਹੈ।\nਨਿਯਮ:\nਕਿਸੇ ਵੀ ਬੰਦ ਲੂਪ (Closed Loop) ਦੇ ਦੁਆਲੇ ਸਾਰੀਆਂ ਵੋਲਟੇਜਾਂ ਦਾ ਜੋੜ ਜ਼ੀਰੋ ਹੁੰਦਾ ਹੈ:\n∑ V_k = 0 (ਜਾਂ ਕੁੱਲ ਵੋਲਟੇਜ ਵਾਧਾ = ਕੁੱਲ ਵੋਲਟੇਜ ਡ੍ਰੌਪ)\nਅਸਲ ਉਦਾਹਰਨ: ਜਿਵੇਂ ਪਹਾੜ ’ਤੇ ਚੜ੍ਹ ਕੇ ਵਾਪਸ ਉਸੇ ਤੰਬੂ ’ਤੇ ਆਉਣ ਨਾਲ ਉਚਾਈ ਵਿੱਚ ਕੁੱਲ ਬਦਲਾਅ ਜ਼ੀਰੋ ਹੁੰਦਾ ਹੈ, ਉਸੇ ਤਰ੍ਹਾਂ ਸਰਕਟ ਵਿੱਚ ਕੁੱਲ ਊਰਜਾ ਬਰਾਬਰ ਰਹਿੰਦੀ ਹੈ।'
};
