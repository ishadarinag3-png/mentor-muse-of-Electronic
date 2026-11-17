import { CurriculumLesson } from '../../types';

export const LESSON_7_VOLTAGE_BETWEEN_TWO_POINTS: CurriculumLesson = {
  id: 'ch2-voltage-between-two-points',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Voltage Between Two Points: Polarity, Reference Nodes, and Differential Measurement',
  shortDescription: 'Master voltage as a two-point differential quantity: polarity signs (+/-), double-subscript notation V_AB, common ground references, floating supplies, and proper DMM probing.',
  estimatedMinutes: 26,
  learningObjectives: [
    'Demonstrate why voltage is strictly a two-point measurement with zero physical meaning at a single isolated point.',
    'Apply double-subscript notation: V_AB = V_A - V_B = -V_BA.',
    'Explain the role of circuit Ground (Earth Ground, Chassis Ground, Signal Ground) as a shared 0V reference datum.',
    'Identify floating voltages (galvanically isolated nodes) and explain why measuring a floating node without a shared ground reference yields undefined readings.',
    'Measure single-ended and differential voltages accurately using a digital multimeter.'
  ],
  prerequisites: ['ch2-electric-potential', 'ch2-voltage-energy-per-charge'],
  whyItMatters: 'Measurement errors and ground loops are the leading causes of fried oscilloscope probes, burned PCB ground traces, and inaccurate sensor data. Understanding that voltage is inherently differential prevents catastrophic accidental shorts when probing powered hardware.',
  intuitionAnalogy: 'Think of measuring height: saying "this table is 3 feet tall" implicitly means 3 feet above the floor (the reference ground). If the table is sitting on the 10th floor of a skyscraper, its height above sea level is 120 feet, but its height above the floor is still 3 feet. Voltage is identical: when you measure the voltage across a resistor, you are measuring the height difference between its two terminals, regardless of whether both terminals are at 100V and 105V relative to Earth.',
  microscopicPhysics: 'Electrostatic force fields \\vec{E} originate on positive charges and terminate on negative charges. The potential difference V_{AB} between point A (position \\vec{r}_A) and point B (position \\vec{r}_B) is the line integral of the electric field along any continuous path connecting B to A: V_{AB} = -\\int_{B}^{A} \\vec{E} \\cdot d\\vec{\\ell} = \\int_{A}^{B} \\vec{E} \\cdot d\\vec{\\ell}. Because the line integral of a conservative electrostatic field around any closed loop is zero (\\oint \\vec{E} \\cdot d\\vec{\\ell} = 0), V_{AB} depends strictly on the two endpoints, not on the intermediate path.',
  formalDefinition: 'The voltage between point A and point B (denoted V_{AB}) is the electric potential of point A with respect to point B: V_{AB} = V_A - V_B. If V_{AB} > 0, point A is at a higher potential than point B (positive polarity); if V_{AB} < 0, point A is at a lower potential than point B (negative polarity).',
  coreTheory: 'Key Rules for Voltage Between Two Points:\n1. Double-Subscript Notation:\n   V_{AB} = V_A - V_B = -V_{BA}\n   The first subscript (A) represents the positive test point (where the RED DMM probe touches); the second subscript (B) represents the reference point (where the BLACK DMM probe touches).\n2. Ground Types:\n   - Earth Ground: Physical connection to Earth via a copper grounding rod (for personnel safety).\n   - Chassis Ground: Connection to the metal frame/enclosure of the equipment.\n   - Signal / Digital Ground: The 0V reference trace or plane for low-voltage signals.\n3. Floating Circuits:\n   A battery or transformer-isolated power supply is "floating" if neither of its output terminals is connected to Earth or system ground. The voltage difference across its terminals is well-defined (e.g. 9V), but its potential relative to external earth ground is indeterminate.\n4. Single-Ended vs Differential Probing:\n   - Single-Ended: Measurement taken between a specific signal node and system Ground (V_A relative to GND).\n   - Differential: Measurement taken directly across two non-ground nodes (V_{AB} = V_A - V_B) without referencing Ground.',
  mathematicalModel: [
    {
      id: 'eq-double-subscript-voltage',
      name: 'Double-Subscript Voltage Relation',
      latex: 'V_{AB} = V_A - V_B = -V_{BA}',
      plain: 'V_AB = V_A - V_B = -V_BA',
      variables: [
        { symbol: 'V_{AB}', meaning: 'Voltage of Node A with respect to Node B', unit: 'Volts (V)' },
        { symbol: 'V_A', meaning: 'Potential at Node A relative to reference 0V', unit: 'Volts (V)' },
        { symbol: 'V_B', meaning: 'Potential at Node B relative to reference 0V', unit: 'Volts (V)' }
      ],
      workedSubstitution: 'V_A = +15.0 V, V_B = +5.0 V => V_AB = 15.0 - 5.0 = +10.0 V; V_BA = 5.0 - 15.0 = -10.0 V',
      result: 'V_AB = +10.0 V, V_BA = -10.0 V',
      calculatorFormulaId: 'voltage_two_points'
    }
  ],
  derivationSteps: [
    'Define potential at node A relative to datum ground 0: V_A = -∫_{0}^{A} E · dl.',
    'Define potential at node B relative to datum ground 0: V_B = -∫_{0}^{B} E · dl.',
    'Subtract equations: V_A - V_B = -∫_{0}^{A} E · dl - (-∫_{0}^{B} E · dl) = ∫_{A}^{0} E · dl + ∫_{0}^{B} E · dl = ∫_{A}^{B} E · dl.',
    'By definition of potential difference, ∫_{A}^{B} E · dl = V_{AB}. Therefore, V_{AB} = V_A - V_B.'
  ],
  assumptions: [
    'No time-varying magnetic flux cutting through the measurement loop (quasi-static approximation).',
    'Voltmeter input impedance is sufficiently high that it draws negligible current from the circuit under test.'
  ],
  workedExample: {
    problemStatement: 'In an industrial sensor circuit, a voltage divider consists of three series resistors (R1 = 10 kΩ, R2 = 20 kΩ, R3 = 30 kΩ) connected across a 24.0 V DC power supply. The bottom of R3 is connected to Ground (Node D = 0V). Node A is at the top of R1 (+24V), Node B is between R1 and R2, and Node C is between R2 and R3.\n(a) Calculate the node potentials V_A, V_B, V_C relative to ground.\n(b) Calculate the differential voltages V_AB, V_BC, V_CD, and V_AC.\n(c) If the DMM red lead is placed on Node C and black lead on Node A, what voltage reading V_CA will the meter display?',
    givenValues: {
      'Total Voltage (V_s)': '24.0 V',
      'R1': '10 kΩ',
      'R2': '20 kΩ',
      'R3': '30 kΩ',
      'Total Resistance': '60 kΩ',
      'Ground Node': 'Node D = 0.0 V'
    },
    stepByStepSolution: [
      'Step 1: Calculate circuit current: I = V_s / R_total = (24.0 V) / (60.0 kΩ) = 0.40 mA.',
      'Step 2: Calculate voltage drops across each resistor: V_R1 = I * R1 = 0.40 mA * 10 kΩ = 4.0 V; V_R2 = 0.40 mA * 20 kΩ = 8.0 V; V_R3 = 0.40 mA * 30 kΩ = 12.0 V.',
      'Step 3: Calculate node potentials: V_D = 0.0 V; V_C = V_D + V_R3 = 12.0 V; V_B = V_C + V_R2 = 12.0 + 8.0 = 20.0 V; V_A = V_B + V_R1 = 20.0 + 4.0 = 24.0 V.',
      'Step 4: Calculate differential voltages: V_AB = V_A - V_B = 24.0 - 20.0 = +4.0 V; V_BC = V_B - V_C = 20.0 - 12.0 = +8.0 V; V_CD = V_C - V_D = 12.0 - 0.0 = +12.0 V; V_AC = V_A - V_C = 24.0 - 12.0 = +12.0 V.',
      'Step 5: Calculate V_CA (Red on C, Black on A): V_CA = V_C - V_A = 12.0 V - 24.0 V = -12.0 V.'
    ],
    finalAnswer: 'Node Potentials: V_A = 24V, V_B = 20V, V_C = 12V, V_D = 0V; Differential: V_AB = +4V, V_BC = +8V, V_CD = +12V; Meter Reading V_CA = -12.0 V'
  },
  circuitDiagram: {
    title: 'Differential Voltage Probing vs Ground-Referenced Measurements',
    circuitId: 'ch2-differential-probing',
    type: 'SCHEMATIC',
    asciiDiagram: `  [ +24V Supply ] ---- (Node A: V_A = +24.0V)
                                |
                              [ R1 ] (10k)  <-- V_AB = V_A - V_B = +4.0V
                                |
                        (Node B: V_B = +20.0V)
                                |
                              [ R2 ] (20k)  <-- V_BC = V_B - V_C = +8.0V  [ DMM RED PROBE (+) on B ]
                                |                                         [ DMM BLK PROBE (-) on C ] -> Reads +8.0V
                        (Node C: V_C = +12.0V)
                                |
                              [ R3 ] (30k)  <-- V_CD = V_C - V_D = +12.0V
                                |
  [ Ground Reference ] - (Node D: V_D = 0.0V)`,
    diagramExplanation: {
      whatItRepresents: 'Resistive ladder illustrating both ground-referenced node potentials and floating differential component voltages.',
      keyParts: ['Power Supply (+24V)', 'Series Resistors R1, R2, R3', 'Probe Connection Points (Nodes A, B, C, D)'],
      signalRelationships: 'To measure voltage across R2, probes are connected directly across nodes B and C. The meter measures the difference (20V - 12V = 8V) without needing any connection to Node D ground.',
      whatToNotice: 'Reversing the meter leads (Red on C, Black on B) displays exactly -8.0V on the DMM LCD display.',
      commonMistake: 'Assuming that the negative DMM probe must always be clipped to 0V Ground (a DMM is fully floating and can measure across any two nodes).'
    }
  },
  visuals: [
    {
      id: "ch2-voltage-between-two-points-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Two leads, two points",
      caption: "Every voltage measurement touches two points — this oscilloscope probe and its ground lead define the pair. A voltage never belongs to a single point; it is the difference between two, and this lesson builds that discipline.",
      photo: {
        src: "/photos/ch2-l07-scope-probe.jpg",
        alt: "Two leads, two points",
        fileName: "Old Soviet oscilloscope probe.JPG",
        credit: "afonkin08",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Old_Soviet_oscilloscope_probe.JPG",
      },
    },
    {
      id: "ch2-voltage-between-two-points-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "V_AB = V_A − V_B",
      caption: "Node A sits at 8 V and node B at 3 V, both measured against ground — but the component between them only ever feels the difference, 5 V. The voltmeter connected directly across it reports exactly that difference.",
      primary: true,
      diagramId: "ch2-d-differential-voltage",
    },
    {
      id: "ch2-voltage-between-two-points-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Measuring where ground does not exist",
      caption: "A battery-powered circuit floats: none of its points has a defined voltage to earth, yet differences between its points are perfectly defined. The meter reports only the difference between its leads — swap them and the sign flips.",
      diagramId: "ch2-p-floating-measurement",
    },
    {
      id: "ch2-voltage-between-two-points-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Probing a live circuit",
      caption: "A multimeter connected across a working circuit: red lead on one point, black on another, and the display shows the difference. Choosing the black lead's home is choosing your reference — the most common measurement mistake is forgetting that.",
      photo: {
        src: "/photos/ch2-l07-probing.jpg",
        alt: "Probing a live circuit",
        fileName: "Fluke 70 series II multimeter (connected) 01.jpg",
        credit: "OliCol11",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Fluke_70_series_II_multimeter_(connected)_01.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Oscilloscope Ground Clip Hazard: Unlike a battery-powered DMM (which is galvanically isolated and floating), standard bench oscilloscope probe ground clips are physically connected to mains Earth Ground. Clipping an oscilloscope ground lead to Node B (+20V) creates a dead short from Node B to Earth, instantly destroying the board or probe.',
    'Differential Probes: To safely measure voltage across R2 (+20V to +12V) with an oscilloscope, you MUST use an active differential probe or perform a math subtraction (Ch1 - Ch2).'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Plug Red lead into V/Ω jack and Black lead into COM jack.',
      'Select DC Voltage mode on the DMM dial.',
      'To measure V_BC: Touch Red probe tip to Node B and Black probe tip to Node C.',
      'Observe reading on LCD: displays +8.00 V.',
      'Reverse probe tips (Red on C, Black on B): observe reading changes to -8.00 V.',
      'Verify that |V_BC| = |V_CB| and sign reflects probe polarity.'
    ],
    expectedReading: '+8.00 V with normal polarity, -8.00 V with inverted polarity.',
    safetyPrecautions: ['Never let probe tips slip and bridge adjacent PCB pins (causes accidental short circuits between rails).']
  },
  commonMisconceptions: [
    {
      misconception: 'A point in a circuit can have a voltage of 5V all by itself.',
      scientificReality: 'Voltage is strictly a potential difference between two points. When an engineer says "Node A is 5V", they are using shorthand for "the potential difference between Node A and the circuit Ground reference is 5V".'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Bench oscilloscope sparks and trips circuit breaker when ground clip is connected to a motor driver H-bridge',
      probableCause: 'Connecting oscilloscope ground clip (bonded to mains Earth) to a floating or high-side H-bridge switching node',
      diagnosticCheck: 'Use DMM to check continuity between scope ground shell and wall Earth ground (measures 0 Ω, confirming earth bond)',
      remedy: 'Use a high-voltage active differential probe (100:1) or an isolated battery-powered handheld oscilloscope'
    }
  ],
  hardwareApplication: 'Differential amplifier design (INA128 instrumentation amplifiers), battery cell voltage monitoring in BMS, and high-side current sensing.',
  practiceQuestions: [
    {
      id: 'q-ch2-7',
      question: 'A technician connects a DMM with the RED probe on Node P (V_P = +3.3 V) and the BLACK probe on Node Q (V_Q = +12.0 V). What voltage reading V_PQ will the DMM display?',
      options: [
        '+8.70 V',
        '-8.70 V',
        '+15.30 V',
        '-15.30 V'
      ],
      correctOptionIndex: 1,
      explanation: 'V_PQ = V_P - V_Q = (+3.3 V) - (+12.0 V) = -8.70 Volts. The DMM displays -8.70 V because the red probe is at a lower potential than the black probe.',
      hint: 'The DMM computes: Red probe potential minus Black probe potential.',
      punjabiExplanation: '$V_{PQ} = V_P - V_Q = 3.3 - 12.0 = -8.70\\text{ V}$ ਹੁੰਦਾ ਹੈ। ਲਾਲ ਪ੍ਰੋਬ ਕਾਲੀ ਨਾਲੋਂ ਘੱਟ ਵੋਲਟੇਜ \'ਤੇ ਹੋਣ ਕਾਰਨ ਮੀਟਰ ਨੈਗੇਟਿਵ ਰੀਡਿੰਗ ਦਿਖਾਏਗਾ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain why voltage is always a two-point differential measurement, explain the meaning of the +/- polarity sign on a DMM, and describe why clipping a standard oscilloscope ground clip to a non-zero circuit node can cause a destructive short circuit.',
    rubricCriteria: [
      'States that voltage V_AB = V_A - V_B is inherently a difference between two spatial points.',
      'Explains that the DMM polarity sign indicates whether the red probe potential is higher (+) or lower (-) than the black probe potential.',
      'Explains that oscilloscope ground clips are bonded to mains Earth Ground, so connecting the clip to any non-zero potential creates a dead short circuit path through the scope power cord to Earth.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage',
      pageNumber: 42,
      sectionTitle: '2.5 Two-Point Voltage Notation and Ground'
    }
  ],
  punjabiSummary: 'ਵੋਲਟੇਜ ਹਮੇਸ਼ਾ ਦੋ ਬਿੰਦੂਆਂ ਵਿਚਕਾਰ ਪੋਟੈਂਸ਼ੀਅਲ ਦਾ ਫਰਕ ਹੁੰਦਾ ਹੈ ($V_{AB} = V_A - V_B$)—ਕਿਸੇ ਇੱਕਲੇ ਪੁਆਇੰਟ ਦੀ ਕੋਈ ਵੋਲਟੇਜ ਨਹੀਂ ਹੁੰਦੀ। ਜਦੋਂ ਲਾਲ ਪ੍ਰੋਬ ਉੱਚੇ ਪੋਟੈਂਸ਼ੀਅਲ \'ਤੇ ਹੁੰਦੀ ਹੈ ਤਾਂ ਮੀਟਰ +V ਦਿਖਾਉਂਦਾ ਹੈ, ਅਤੇ ਪੁੱਠੀ ਲਗਾਉਣ \'ਤੇ -V ਦਿਖਾਉਂਦਾ ਹੈ। ਆਸੀਲੋਸਕੋਪ ਦੀ ਗਰਾਊਂਡ ਕਲਿੱਪ ਹਮੇਸ਼ਾ 0V ਗਰਾਊਂਡ ਨਾਲ ਹੀ ਲਗਾਉਣੀ ਚਾਹੀਦੀ ਹੈ ਕਿਉਂਕਿ ਇਹ ਧਰਤੀ (Earth) ਨਾਲ ਜੁੜੀ ਹੁੰਦੀ ਹੈ।'
};
