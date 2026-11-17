import { CurriculumLesson } from '../../types';

export const LESSON_14_CONDUCTANCE: CurriculumLesson = {
  id: 'ch2-conductance',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Conductance: Siemens, Parallel Circuit Simplification, and Current Dividers',
  shortDescription: 'Master conductance G = 1/R (Siemens): linear parallel circuit addition G_total = G1 + G2 + G3, current divider ratios, and admittance formulations in RF networks.',
  estimatedMinutes: 26,
  learningObjectives: [
    'Define electrical conductance as the reciprocal of resistance: G = 1/R, with SI unit Siemens (1 S = 1 Ω⁻¹ = 1 A/V).',
    'Reformulate Ohm’s Law and Joule’s Power Law in terms of conductance: I = G · V and P = G · V² = I² / G.',
    'Simplify parallel circuit networks by direct summation of branch conductances: G_{\\text{total}} = \\sum G_k.',
    'Derive and apply the conductance-based current divider rule: I_k = I_{\\text{total}} \\cdot (G_k / G_{\\text{total}}).',
    'Relate DC conductance to AC admittance (Y = G + jB) and transistor transconductance (g_m).'
  ],
  prerequisites: ['ch2-resistance-physical-foundation', 'ch2-resistivity'],
  whyItMatters: 'Parallel circuit analysis using resistance requires cumbersome reciprocal formulas (1/R_total = 1/R1 + 1/R2...). Switching to conductance transforms messy fractions into simple, linear additions (G_total = G1 + G2). Conductance is the native foundation for SPICE nodal admittance matrices, transistor small-signal models (g_m), and RF Smith charts.',
  intuitionAnalogy: 'Think of conductance like opening additional checkout lanes at a busy supermarket. Resistance measures how long the line is at a single lane (impediment to flow). Conductance measures how many total customers the store can process per minute (ease of flow). When you open a 2nd, 3rd, and 4th lane in parallel, you simply add their customer capacities together. The total throughput capacity (conductance) is the direct sum of each individual lane’s capacity.',
  microscopicPhysics: 'Macroscopic conductance G = \\sigma \\frac{A}{L} is directly proportional to electrical conductivity \\sigma = n e \\mu. Adding parallel conductive channels provides additional physical cross-sectional area A_total = A_1 + A_2 + \\dots for mobile charge carriers to traverse between two equipotential nodes. Because total current is the sum of currents through each parallel cross-section (I_total = J_1 A_1 + J_2 A_2), the net conductance of the parallel network is the algebraic sum of individual branch conductances.',
  formalDefinition: 'Electrical conductance (symbol G) is the measure of how easily an electric current flows through a two-terminal circuit element: G = \\frac{1}{R} = \\frac{I}{V}. Its SI unit is the Siemens (S), formerly known as the mho (℧, Ohm spelled backward).',
  coreTheory: 'Key Mathematical & Circuit Principles:\n1. Conductance Definition:\n   G = \\frac{1}{R} = \\frac{I}{V} \\quad [\\text{Siemens, S} = \\text{A/V} = \\Omega^{-1}]\n2. Ohm’s Law & Power in Conductance Form:\n   I = G \\cdot V, \\quad V = \\frac{I}{G}, \\quad P = V \\cdot I = G \\cdot V^2 = \\frac{I^2}{G}\n3. Parallel Circuit Simplification:\n   In a parallel circuit where all branches share identical voltage V:\n   I_{\\text{total}} = I_1 + I_2 + I_3 + \\dots = G_1 V + G_2 V + G_3 V = (G_1 + G_2 + G_3) V\n   Therefore:\n   G_{\\text{total}} = G_1 + G_2 + G_3 + \\dots + G_N = \\sum_{k=1}^{N} G_k\n4. Conductance Current Divider Rule:\n   For any branch k in a parallel network:\n   I_k = I_{\\text{total}} \\cdot \\left(\\frac{G_k}{G_{\\text{total}}}\\right)\n   (Notice: Unlike resistance current dividers which require inverted fractions, conductance current dividers are directly proportional to the branch conductance!).\n5. Series Circuit Conductance:\n   In series circuits where elements share identical current:\n   \\frac{1}{G_{\\text{total}}} = \\frac{1}{G_1} + \\frac{1}{G_2} + \\dots + \\frac{1}{G_N}.',
  mathematicalModel: [
    {
      id: 'eq-conductance-definition',
      name: 'Conductance Definition',
      latex: 'G = \\frac{1}{R} = \\frac{I}{V}',
      plain: 'G = 1 / R = I / V',
      variables: [
        { symbol: 'G', meaning: 'Electrical Conductance', unit: 'Siemens (S)' },
        { symbol: 'R', meaning: 'Electrical Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'I', meaning: 'Current', unit: 'Amperes (A)' },
        { symbol: 'V', meaning: 'Voltage', unit: 'Volts (V)' }
      ],
      workedSubstitution: 'R = 50.0 Ω => G = 1 / (50.0 Ω) = 0.020 Siemens (20.0 mS)',
      result: '20.0 mS',
      calculatorFormulaId: 'conductance_definition'
    },
    {
      id: 'eq-conductance-current-divider',
      name: 'Conductance Current Divider Formula',
      latex: 'I_k = I_{\\text{total}} \\cdot \\frac{G_k}{G_{\\text{total}}}',
      plain: 'I_k = I_total * (G_k / G_total)',
      variables: [
        { symbol: 'I_k', meaning: 'Current through Branch k', unit: 'Amperes (A)' },
        { symbol: 'I_{\\text{total}}', meaning: 'Total Source Current entering parallel node', unit: 'Amperes (A)' },
        { symbol: 'G_k', meaning: 'Conductance of Branch k', unit: 'Siemens (S)' },
        { symbol: 'G_{\\text{total}}', meaning: 'Total Parallel Conductance (∑ G_i)', unit: 'Siemens (S)' }
      ],
      workedSubstitution: 'I_total = 6.0 A, G1 = 30 mS, G_total = 60 mS => I1 = 6.0 * (30 / 60) = 3.0 A',
      result: '3.00 A'
    }
  ],
  derivationSteps: [
    'For N parallel branches connected across common voltage V: I_total = ∑ I_k.',
    'Substitute I_k = G_k · V into the summation: I_total = ∑ (G_k · V) = V · (∑ G_k).',
    'Define total equivalent conductance as G_total = I_total / V.',
    'Equating terms gives: G_total = G_1 + G_2 + ... + G_N.',
    'To find individual branch current: I_k = G_k · V = G_k · (I_total / G_total) = I_total · (G_k / G_total).'
  ],
  assumptions: [
    'Linear two-terminal ohmic resistors.',
    'DC steady-state operation.'
  ],
  workedExample: {
    problemStatement: 'Three precision resistors are connected in parallel across a 12.0 V DC power rail: R1 = 100 Ω, R2 = 200 Ω, and R3 = 500 Ω.\n(a) Convert each resistance into conductance in millisiemens (mS).\n(b) Calculate total parallel conductance G_total in mS.\n(c) Calculate equivalent total resistance R_total in Ohms.\n(d) Calculate total supply current I_total and individual branch currents I1, I2, I3 using the conductance current divider rule.',
    givenValues: {
      'R1': '100 Ω',
      'R2': '200 Ω',
      'R3': '500 Ω',
      'Supply Voltage (V)': '12.0 V'
    },
    stepByStepSolution: [
      'Step 1: Calculate individual conductances:\n  G1 = 1 / 100 Ω = 0.010 S = 10.0 mS\n  G2 = 1 / 200 Ω = 0.005 S = 5.0 mS\n  G3 = 1 / 500 Ω = 0.002 S = 2.0 mS',
      'Step 2: Calculate total parallel conductance by direct summation:\n  G_total = G1 + G2 + G3 = 10.0 mS + 5.0 mS + 2.0 mS = 17.0 mS (0.017 S).',
      'Step 3: Calculate equivalent total resistance:\n  R_total = 1 / G_total = 1 / (0.017 S) = 58.82 Ω.',
      'Step 4: Calculate total current: I_total = G_total * V = (0.017 S) * (12.0 V) = 0.204 A (204.0 mA).',
      'Step 5: Calculate branch currents using conductance current divider:\n  I1 = I_total * (G1 / G_total) = 204.0 mA * (10.0 / 17.0) = 120.0 mA\n  I2 = I_total * (G2 / G_total) = 204.0 mA * (5.0 / 17.0) = 60.0 mA\n  I3 = I_total * (G3 / G_total) = 204.0 mA * (2.0 / 17.0) = 24.0 mA\n  Check sum: 120 + 60 + 24 = 204 mA (Exact match!).'
    ],
    finalAnswer: 'G1 = 10 mS, G2 = 5 mS, G3 = 2 mS; G_total = 17.0 mS; R_total = 58.82 Ω; Branch Currents: I1 = 120 mA, I2 = 60 mA, I3 = 24 mA'
  },
  circuitDiagram: {
    title: 'Parallel Conductance Network Summation and Direct Current Splitting',
    circuitId: 'ch2-conductance-network',
    type: 'SCHEMATIC',
    asciiDiagram: `  [ +12.0V Rail ] ----------------+----------------+----------------+
                                  |                |                |
                                  v I1 = 120 mA    v I2 = 60 mA     v I3 = 24 mA
                                [ G1: 10 mS ]    [ G2: 5 mS ]     [ G3: 2 mS ]
                                (R1 = 100 Ω)     (R2 = 200 Ω)     (R3 = 500 Ω)
                                  |                |                |
  [ Ground Rail: 0V ] ------------+----------------+----------------+
                                  ^
                                  |-- Total Conductance: G_total = G1 + G2 + G3 = 17 mS (I_total = 204 mA)`,
    diagramExplanation: {
      whatItRepresents: 'Three-branch parallel network analyzed using conductance parameters.',
      keyParts: ['Common Voltage Supply Rail (+12V)', 'Branch 1 Conductance (10 mS)', 'Branch 2 Conductance (5 mS)', 'Branch 3 Conductance (2 mS)', 'Ground Bus (0V)'],
      signalRelationships: 'Because all branches share 12.0 V, each branch current is simply I_k = G_k · V. Total current is I_total = G_total · V.',
      whatToNotice: 'Branch current is directly proportional to branch conductance: the branch with highest conductance (10 mS) carries the largest share of current (120 mA).',
      commonMistake: 'Using the two-resistor formula R1·R2/(R1+R2) repeatedly for 3 or more resistors, which creates tedious arithmetic errors compared to adding conductances directly.'
    }
  },
  visuals: [
    {
      id: "ch2-conductance-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Parallel paths in a real panel",
      caption: "Inside a distribution panel, every circuit is another parallel path for current. Conductance — how easily a path accepts current, measured in siemens — is the natural language for parallel networks like this one.",
      photo: {
        src: "/photos/ch2-l14-panel.jpg",
        alt: "Parallel paths in a real panel",
        fileName: "Correct TN-C in old apartment building.JPG",
        credit: "Dmitry G",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Correct_TN-C_in_old_apartment_building.JPG",
      },
    },
    {
      id: "ch2-conductance-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "In parallel, conductances add",
      caption: "Three branches of 2, 4 and 4 Ω become 0.50, 0.25 and 0.25 siemens — and parallel conductances simply add: 1.00 S total, an equivalent resistance of 1 Ω. No reciprocal-of-reciprocals gymnastics required.",
      primary: true,
      diagramId: "ch2-d-parallel-conductance",
    },
    {
      id: "ch2-conductance-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Current splits by conductance share",
      caption: "Ten amperes arrive at a junction shared by 3 S and 1 S branches: the flow divides 7.5 A and 2.5 A, exactly in proportion to conductance. The wider the door, the larger the share of the crowd.",
      diagramId: "ch2-p-current-divider-flow",
    },
    {
      id: "ch2-conductance-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Sharing load across parallel cables",
      caption: "Temporary festival power distribution runs several cables in parallel to share a heavy load. Each added cable adds its conductance, drops the total resistance, and takes its proportional share of the current.",
      photo: {
        src: "/photos/ch2-l14-festival-power.jpg",
        alt: "Sharing load across parallel cables",
        fileName: "ZveraFestivalPower.jpg",
        credit: "Staffan Vilcans",
        license: "CC BY-SA 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:ZveraFestivalPower.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Transistor Transconductance (g_m): In MOSFETs and BJTs, gain is quantified as transconductance g_m = dI_out / dV_in measured in milliSiemens (mS) or Amperes/Volt (e.g. g_m = 25 mS means a 10 mV gate voltage change produces a 0.25 mA drain current change).',
    'RF Admittance Parameters (Y-Parameters): In microwave circuit design, parallel circuit elements and transmission line stubs are analyzed using complex admittance Y = G + jB on Smith charts.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Measure resistance R of each parallel component using a DMM in Ohms mode (e.g. R = 50.0 Ω).',
      'Calculate conductance: G = 1 / R = 1 / 50.0 = 0.020 S = 20.0 mS.',
      'Some high-end bench multimeters (e.g. Fluke 87V, Keysight 34465A) feature a dedicated Conductance (nS) measurement range for measuring ultra-high resistances (> 100 MΩ, such as cable insulation leakage).'
    ],
    expectedReading: 'Conductance displayed in mS or nS matching component value.',
    safetyPrecautions: ['Ensure component is disconnected from power before taking resistance/conductance measurements.']
  },
  commonMisconceptions: [
    {
      misconception: 'The unit of conductance is called the "mho" in modern international standards.',
      scientificReality: 'While "mho" (℧) was widely used in 20th-century American texts, the official SI unit since 1971 is the Siemens (symbol S), named after Werner von Siemens.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Coaxial cable insulation passes simple DMM resistance test but RF signal suffers high attenuation',
      probableCause: 'Moisture ingress inside cable dielectric creating parasitic parallel conductance (G_leak > 10 nS/m) that shunts RF power to shield',
      diagnosticCheck: 'Use a high-voltage Megohmmeter (insulation tester) or nanoSiemens conductance meter to measure dielectric leakage between center pin and shield',
      remedy: 'Replace water-damaged coaxial cable run with outdoor-rated flooded gel-filled coaxial cable'
    }
  ],
  hardwareApplication: 'FET transconductance characterization, RF matching networks, SPICE nodal analysis solvers, and high-voltage cable insulation testing.',
  practiceQuestions: [
    {
      id: 'q-ch2-14',
      question: 'Two conductances G1 = 40 mS and G2 = 60 mS are connected in parallel. If a total current of 500 mA enters the parallel combination, what current I1 flows through branch G1?',
      options: [
        'I1 = 300 mA',
        'I1 = 200 mA',
        'I1 = 250 mA',
        'I1 = 100 mA'
      ],
      correctOptionIndex: 1,
      explanation: 'Total conductance G_total = G1 + G2 = 40 mS + 60 mS = 100 mS. Current through G1 is I1 = I_total · (G1 / G_total) = (500 mA) · (40 / 100) = 200 mA.',
      hint: 'Branch current is directly proportional to its conductance: I1 = I_total · (G1 / G_total).',
      punjabiExplanation: 'ਕੁੱਲ ਕੰਡਕਟੈਂਸ $G_{\\text{total}} = 40 + 60 = 100\\text{ mS}$ ਹੈ। ਸ਼ਾਖਾ G1 ਵਿੱਚੋਂ ਕਰੰਟ $I_1 = 500 \\times (40 / 100) = 200\\text{ mA}$ ਲੰਘੇਗਾ।'
    }
  ],
  masteryCheck: {
    prompt: 'Define electrical conductance, state its SI unit and historical name, formulate the parallel conductance summation rule, and derive the conductance-based current divider equation.',
    rubricCriteria: [
      'Defines conductance as the reciprocal of resistance (G = 1/R) with SI unit Siemens (S) and historical unit mho.',
      'Explains that parallel conductances add directly: G_total = G1 + G2 + ... + GN.',
      'Derives I_k = I_total · (G_k / G_total) using Ohm’s Law I = GV and KCL.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 3: Resistance',
      pageNumber: 76,
      sectionTitle: '3.4 Conductance'
    }
  ],
  punjabiSummary: 'ਕੰਡਕਟੈਂਸ (Conductance, $G = 1/R$) ਇਹ ਮਾਪਦੀ ਹੈ ਕਿ ਕਰੰਟ ਕਿੰਨੀ ਆਸਾਨੀ ਨਾਲ ਲੰਘ ਸਕਦਾ ਹੈ। ਇਸਦੀ SI ਇਕਾਈ ਸੀਮਨਜ਼ (Siemens, S) ਹੈ। ਪੈਰਲਲ ਸਰਕਟਾਂ ਵਿੱਚ ਕੁੱਲ ਕੰਡਕਟੈਂਸ ਸਿੱਧੀ ਜੁੜ ਜਾਂਦੀ ਹੈ: $G_{\\text{total}} = G_1 + G_2 + G_3$, ਜਿਸ ਨਾਲ ਪੈਰਲਲ ਕਰੰਟ ਵੰਡ ਦੀ ਗਣਨਾ ($I_k = I_{\\text{total}} \\frac{G_k}{G_{\\text{total}}}$) ਬਹੁਤ ਸਰਲ ਹੋ ਜਾਂਦੀ ਹੈ।'
};
