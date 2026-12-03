import { CurriculumLesson } from '../../types';

export const ch3_lesson8_current_division: CurriculumLesson = {
  id: 'ch3_l8_current_division',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 8: Current Division',
  shortDescription: 'Master current division principles: mathematical derivation of the opposite-resistor rule for two branches, generalized conductance current division, ammeter shunt design, and balancing parallel semiconductor loads.',
  estimatedMinutes: 25,
  learningObjectives: [
    'Derive the two-resistor current divider formula I_1 = I_total · [R2 / (R1 + R2)] from Ohm’s Law and KCL.',
    'Explain why the numerator contains the OPPOSITE branch resistance (R2) rather than the self resistance (R1).',
    'Generalize current division to N parallel branches using conductances: I_k = I_total · [G_k / G_total].',
    'Design precision ammeter shunt resistors to extend multimeter current measurement ranges.',
    'Analyze current hogging and thermal runaway risks when paralleling low-resistance semiconductor elements.'
  ],
  prerequisites: ['ch3_l5_parallel_circuits', 'ch3_l7_voltage_divider'],
  whyItMatters: 'Current division explains how electric charge splits at every parallel junction. It is vital for designing high-current PCB traces, ammeter current-sense shunts, paralleled power MOSFETs, and battery cell balancing circuits.',
  intuitionAnalogy: 'Think of a rushing river splitting into two parallel channels: a wide, smooth channel (low resistance) and a narrow, rocky channel (high resistance). Most of the water flow rushes through the wide channel, while only a small trickle flows through the rocky channel. Current naturally favors the path of least resistance.',
  microscopicPhysics: 'At a parallel junction node, electrons experience identical forward electric fields across both parallel branches (since both branches connect between the same equipotential node pair). The rate at which electrons enter each branch is directly proportional to that branch’s cross-sectional area and conductivity (conductance G = σA/L), resulting in current dividing in exact proportion to conductance.',
  formalDefinition: 'Current division is the linear mathematical principle governing the distribution of a total entering electric current among two or more parallel conductive branches, where each branch current is directly proportional to its individual conductance and inversely proportional to its resistance.',
  coreTheory: 'Key governing laws of current division:\n1. Two-Resistor Rule: For total current I_total entering a parallel pair R1 and R2, current through R1 is I_1 = I_total · [R2 / (R1 + R2)], and current through R2 is I_2 = I_total · [R1 / (R1 + R2)].\n2. The Opposite Resistor Trap: Notice that in the two-resistor current divider formula, the numerator contains the OPPOSITE resistor (R2 for finding I_1). This is because current is inversely proportional to resistance.\n3. Generalized N-Branch Rule: For any number of parallel branches, current through branch k is I_k = I_total · [G_k / G_total] = I_total · [R_eq / R_k], where G = 1/R.\n4. Ammeter Shunt Resistors: To measure large currents (e.g. 50 A) with a delicate 1 mA meter movement, a precision low-value shunt resistor R_shunt is placed in parallel to bypass 49.999 A around the meter.\n5. Thermal Runaway in Paralleled Diodes/Bipolar Transistors: Unlike linear resistors where higher temperature increases resistance (limiting current), forward-biased PN junctions exhibit negative temperature coefficients; without balancing resistors, one branch draws more current, gets hotter, draws even more current ("current hogging"), and destroys itself.',
  mathematicalModel: [
    {
      id: 'eq-ch3-8-cdiv-two',
      name: 'Two-Resistor Current Divider Formula',
      latex: 'I_1 = I_{\\text{total}} \\cdot \\left( \\frac{R_2}{R_1 + R_2} \\right), \\quad I_2 = I_{\\text{total}} \\cdot \\left( \\frac{R_1}{R_1 + R_2} \\right)',
      plain: 'I_1 = I_total * (R2 / (R1 + R2)), I_2 = I_total * (R1 / (R1 + R2))',
      variables: [
        { symbol: 'I_1', meaning: 'Current through Branch 1 (R1)', unit: 'Amperes (A)' },
        { symbol: 'I_2', meaning: 'Current through Branch 2 (R2)', unit: 'Amperes (A)' },
        { symbol: 'I_total', meaning: 'Total Current Entering the Junction', unit: 'Amperes (A)' },
        { symbol: 'R_1, R_2', meaning: 'Branch Resistances', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'I_1 = 10.0A * [ 30Ω / (10Ω + 30Ω) ] = 10.0A * (30/40) = 7.50 A; I_2 = 10.0A * (10/40) = 2.50 A',
      result: 'I1 = 7.50 A, I2 = 2.50 A',
      calculatorFormulaId: 'current_divider'
    },
    {
      id: 'eq-ch3-8-cdiv-general',
      name: 'Generalized Conductance Current Divider',
      latex: 'I_k = I_{\\text{total}} \\cdot \\left( \\frac{G_k}{\\sum_{i=1}^n G_i} \\right) = I_{\\text{total}} \\cdot \\left( \\frac{R_{\\text{eq}}}{R_k} \\right)',
      plain: 'I_k = I_total * (G_k / G_total) = I_total * (R_eq / R_k)',
      variables: [
        { symbol: 'I_k', meaning: 'Current in Branch k', unit: 'Amperes (A)' },
        { symbol: 'G_k', meaning: 'Conductance of Branch k (1/R_k)', unit: 'Siemens (S)' },
        { symbol: 'R_eq', meaning: 'Total Parallel Equivalent Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'I_k = 1.20A * (10Ω / 20Ω) = 0.60 A',
      result: '0.60 Amperes'
    }
  ],
  derivationSteps: [
    'Consider total current I_total entering the parallel combination of R1 and R2.',
    'The common voltage across both resistors is V = I_total · R_eq, where R_eq = (R1 · R2) / (R1 + R2).',
    'By Ohm’s Law, current through R1 is I_1 = V / R1.',
    'Substitute the expression for V: I_1 = [ I_total · (R1 · R2) / (R1 + R2) ] / R1.',
    'Cancel R1 in numerator and denominator: I_1 = I_total · [ R2 / (R1 + R2) ].',
    'Similarly, for R2: I_2 = V / R2 = I_total · [ R1 / (R1 + R2) ] (Q.E.D.).'
  ],
  assumptions: [
    'Purely parallel branches sharing identical common node terminals.',
    'Linear resistors operating below saturation and thermal breakdown.'
  ],
  workedExample: {
    problemStatement: 'An analog ammeter movement has an internal coil resistance of R_meter = 50.0 Ω and reaches full-scale deflection with a coil current of I_fs = 1.00 mA. (a) Design a precision shunt resistor R_shunt so the meter can measure full-scale currents of up to 10.0 A. (b) Calculate the power dissipated in the shunt resistor at 10.0 A full-scale. (c) If a 5.0 A current is applied, what current flows through the meter coil?',
    givenValues: {
      'Meter Coil Resistance (R_meter)': '50.0 Ω',
      'Meter Full-Scale Current (I_fs)': '1.00 mA (0.001 A)',
      'Desired Total Full-Scale Current (I_total)': '10.0 A'
    },
    stepByStepSolution: [
      'Step 1: Calculate the required shunt current I_shunt at full scale: I_shunt = I_total - I_fs = 10.000 A - 0.001 A = 9.999 A.',
      'Step 2: Calculate full-scale voltage across the meter coil: V_meter = I_fs · R_meter = 0.001 A · 50.0 Ω = 0.050 V = 50.0 mV.',
      'Step 3: Because the shunt resistor is in parallel with the meter, it experiences the exact same 50.0 mV drop: R_shunt = V_meter / I_shunt = 0.050 V / 9.999 A = 0.0050005 Ω = 5.0005 mΩ.',
      'Step 4: Calculate power dissipated in R_shunt at 10.0 A: P_shunt = I_shunt² · R_shunt = (9.999 A)² · 0.00500 Ω = 0.4999 W ≈ 0.50 Watts.',
      'Step 5: When a 5.0 A current is applied, apply current division: I_meter = I_total · [ R_shunt / (R_shunt + R_meter) ] = 5.0 A · [ 0.0050005 / (0.0050005 + 50.0) ] = 5.0 A · (1 / 10000) = 0.000500 A = 0.500 mA (exactly half-scale deflection).'
    ],
    finalAnswer: 'R_shunt = 5.0005 mΩ (5.00 mΩ); Shunt Power = 0.50 W; At 5.0 A total, meter coil receives 0.500 mA'
  },
  circuitDiagram: {
    title: 'Ammeter Current Shunt Circuit & Current Division',
    circuitId: 'ch3-current-divider-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      [ Total Current In: I_total = 10.0 A ]
                         |
                         +-----------------------------+
                         |                             |
                         | I_meter = 1.0 mA            | I_shunt = 9.999 A
                         v                             v
                       +---+                         +---+
                       | M | Galvanometer Coil       |   | Precision Shunt Resistor
                       |   | (R_meter = 50.0 Ω)      | R | (R_shunt = 5.00 mΩ)
                       +---+                         |   | (P = 0.50 W)
                         |                             +---+
                         |                             |
                         +-----------------------------+
                         |
      [ Total Current Out: I_total = 10.0 A ]`,
    schematicNodes: [
      'Node 1 (Top Common Junction): Incoming 10.0 A current splits',
      'Node 2 (Bottom Common Junction): Recombined 10.0 A current exits'
    ],
    diagramExplanation: {
      whatItRepresents: 'A current divider network configured as an ammeter range extender where 99.99% of current bypasses the delicate meter coil through a low-resistance shunt.',
      keyParts: ['Incoming Current Rail', 'Sensitive Meter Movement (50Ω, 1mA)', 'High-Current Shunt Resistor (5 mΩ)', 'Common Return Node'],
      signalRelationships: 'Because the shunt has 10,000× lower resistance than the meter coil, it carries 10,000× more current, protecting the meter movement while maintaining exact linearity.',
      whatToNotice: 'The formula for I_meter places R_shunt in the numerator: I_meter = I_total · [R_shunt / (R_shunt + R_meter)].',
      commonMistake: 'Accidentally putting R_meter in the numerator, which would calculate I_shunt instead of I_meter.'
    }
  },
  visuals: [
    {
      id: "ch3-l08-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "A resistor built to carry the flood: a 50 A shunt",
      caption: "This heavy shunt resistor is designed to sit in series with a big current and drop a tiny, precisely known voltage. Measuring that drop lets a delicate meter gauge currents that would vaporise it — the current-division trick of this lesson.",
      photo: {
        src: "/photos/ch3-l08-shunt-50a.jpg",
        alt: "A resistor built to carry the flood: a 50 A shunt",
        fileName: "Shuntresistor50A.jpg",
        credit: "Redecke~commonswiki",
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Shuntresistor50A.jpg",
      },
    },
    {
      id: "ch3-l08-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The meter sips, the shunt swallows",
      caption: "Of the 10.0 A arriving, the 50 Ω meter coil takes exactly 1.0 mA and the 5 mΩ shunt takes the other 9.999 A, because both branches share one voltage and current divides in inverse proportion to resistance. The meter's scale is simply labelled 10 000 times larger.",
      primary: true,
      diagramId: "ch3-d-current-shunt",
    },
    {
      id: "ch3-l08-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Why the shares are upside-down",
      caption: "The divider formula contains a swap: a branch's current is proportional to the OTHER branch's resistance. A big resistance opposite means a big share for you — which is why the nearly-zero-resistance shunt ends up carrying nearly everything.",
      diagramId: "ch3-p-inverse-proportion",
    },
    {
      id: "ch3-l08-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Shunts at work: a panel ammeter",
      caption: "Panel ammeters like this one are a millivolt-sensitive movement married to a shunt: the movement never sees more than its tiny share, yet the dial reads the full line current. Current division is what makes heavy-current measurement safe and cheap.",
      photo: {
        src: "/photos/ch3-l08-vintage-ammeter.jpg",
        alt: "Shunts at work: a panel ammeter",
        fileName: "Vintage ammeter.JPG",
        credit: "Altoscroll",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Vintage_ammeter.JPG",
      },
    },
  ],
  practicalInterpretation: [
    'Kelvin 4-Wire Current Shunt Sensing: In battery management systems (BMS), 4-terminal current shunt resistors (e.g. 1 mΩ) separate high-current power connections from sensitive voltage measurement sense traces to eliminate contact resistance errors.',
    'Paralleled MOSFET Current Sharing: When paralleling power MOSFETs to handle 100A motor currents, engineers place small series source resistors (e.g. 10 mΩ) to force equal current division and prevent thermal runaway.'
  ],
  realWorldNonIdeal: [
    'Shunt resistor lead resistance and PCB copper trace resistance (typically 0.5 mΩ per square) can introduce substantial percentage errors on milliohm shunts unless 4-wire Kelvin layout rules are strictly followed.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Connect two precision resistors R1 = 100 Ω (1%) and R2 = 300 Ω (1%) in parallel.',
      'Connect to a constant-current DC power supply set to deliver 100.0 mA total current.',
      'Insert DMM in series with R1: verify I1 = 75.0 mA.',
      'Insert DMM in series with R2: verify I2 = 25.0 mA.',
      'Verify that I1 + I2 = 75.0 mA + 25.0 mA = 100.0 mA (KCL validated).',
      'Switch DMM to DC Volts and measure voltage across both: verify V = 7.50 V (0.100A · 75Ω = 7.50V).'
    ],
    expectedReading: 'I1 = 75.0 mA, I2 = 25.0 mA, V_parallel = 7.50 V.',
    safetyPrecautions: ['High-current shunts get hot rapidly; do not touch shunts dissipating >1W without thermal heatsinking.']
  },
  commonMisconceptions: [
    {
      misconception: 'The current divider formula for branch 1 is I_1 = I_total · [R1 / (R1 + R2)].',
      scientificReality: 'This is the most common student error! The numerator MUST be R2 (the other resistor), because current is inversely proportional to resistance (smaller resistance gets larger current).'
    },
    {
      misconception: 'Current splits equally whenever two components are in parallel.',
      scientificReality: 'Current splits equally IF AND ONLY IF both branch resistances are exactly equal (R1 = R2). If resistances differ, the smaller resistor draws proportionally more current.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Ammeter reads wildly off-scale or burns out during high-current measurement',
      probableCause: 'Shunt resistor was disconnected or has blown open, forcing all 10A through the delicate 1mA meter coil',
      diagnosticCheck: 'Check shunt resistor continuity with power disconnected (must read ~5 mΩ).',
      remedy: 'Replace damaged meter movement and securely solder a properly rated high-wattage current shunt.'
    },
    {
      symptom: 'Current division between two paralleled power MOSFETs is unbalanced, causing one to overheat',
      probableCause: 'Unequal PCB trace lengths to the MOSFET sources or mismatched device threshold voltages (V_th)',
      diagnosticCheck: 'Measure individual source currents using a Rogowski current probe or clip-on DC current clamp.',
      remedy: 'Symmetrize PCB layout and add individual series source ballast resistors.'
    }
  ],
  hardwareApplication: 'Multimeter current ranges, 4-wire Kelvin current-sense amplifiers, multi-phase DC-DC buck converter phase current balancing, and battery management systems (BMS).',
  practiceQuestions: [
    {
      id: 'q-ch3-8-1',
      question: 'A total current of 12.0 A enters a parallel junction of a 4.0 Ω resistor and an 8.0 Ω resistor. What is the current flowing through the 4.0 Ω resistor?',
      options: [
        '4.0 A',
        '8.0 A',
        '6.0 A',
        '3.0 A'
      ],
      correctOptionIndex: 1,
      explanation: 'Applying the current divider formula: I_4Ω = I_total · [ 8.0 / (4.0 + 8.0) ] = 12.0 A · (8/12) = 8.0 A. (The smaller resistor gets 2/3 of the total current).',
      hint: 'Place the opposite resistor (8.0 Ω) in the numerator.'
    },
    {
      id: 'q-ch3-8-2',
      question: 'Why does an ammeter shunt resistor have a very small resistance (e.g. 0.005 Ω) instead of a large resistance?',
      options: [
        'To maximize voltage drop across the meter',
        'To divert almost all of the main circuit current safely around the sensitive meter movement while inserting negligible resistance into the measured circuit',
        'To convert AC current to DC current',
        'To increase the battery voltage'
      ],
      correctOptionIndex: 1,
      explanation: 'A tiny shunt resistance carries the vast majority of current (by current division) and prevents the ammeter from adding significant burden voltage/resistance into the circuit being tested.',
      hint: 'Think about current division and burden voltage.'
    }
  ],
  challengeProblem: {
    statement: 'A three-branch parallel network consists of R1 = 10 Ω, R2 = 20 Ω, and R3 = 30 Ω. A total current of 11.0 A enters the network. (a) Calculate the equivalent resistance R_eq. (b) Calculate the current in each of the three branches using conductance current division. (c) Verify that I1 + I2 + I3 = 11.0 A.',
    solutionHint: 'Compute G1 = 0.10 S, G2 = 0.05 S, G3 = 0.0333 S; G_total = 0.1833 S. Then I_k = 11.0 · (G_k / G_total).',
    numericalAnswer: '(a) R_eq = 5.455 Ω; (b) I1 = 6.00 A, I2 = 3.00 A, I3 = 2.00 A; (c) 6.0 + 3.0 + 2.0 = 11.0 A.'
  },
  masteryCheck: {
    prompt: 'Derive the two-resistor current divider formula from first principles. Explain mathematically and conceptually why the numerator contains the other branch’s resistance rather than its own.',
    rubricCriteria: [
      'Expresses parallel voltage as V = I_total · R_eq = I_total · [(R1·R2)/(R1+R2)].',
      'Applies Ohm’s Law I1 = V / R1.',
      'Cancels R1 to show I1 = I_total · [R2 / (R1 + R2)].',
      'Explains that because current is inversely proportional to resistance, a larger R2 forces more current into R1.'
    ]
  },
  bookReferences: [
    {
      bookId: 'electric-circuits-nilsson',
      bookTitle: 'Electric Circuits',
      author: 'James W. Nilsson & Susan A. Riedel',
      chapter: 'Chapter 3: Simple Resistive Circuits',
      pageNumber: 68,
      sectionTitle: '3.3 The Current-Divider Circuit',
      quoteSnippet: 'The current in any branch is equal to the total current multiplied by the ratio of the parallel equivalent resistance to the resistance of that branch.'
    }
  ],
  punjabiSummary: 'ਕਰੰਟ ਡਿਵੀਜ਼ਨ (Current Division) ਦੱਸਦੀ ਹੈ ਕਿ ਪੈਰਲਲ ਜੋੜ ਉੱਤੇ ਕੁੱਲ ਕਰੰਟ ਕਿਵੇਂ ਵੰਡਿਆ ਜਾਂਦਾ ਹੈ।\nਦੋ ਰਜਿਸਟਰਾਂ ਲਈ ਫਾਰਮੂਲਾ:\nI_1 = I_total · [R2 / (R1 + R2)]\nI_2 = I_total · [R1 / (R1 + R2)]\nਮੁੱਖ ਨੁਕਤਾ: ਉੱਪਰ (Numerator ਵਿੱਚ) ਦੂਜਾ ਰਜਿਸਟਰ ਆਉਂਦਾ ਹੈ, ਕਿਉਂਕਿ ਘੱਟ ਵਿਰੋਧ ਵਾਲੀ ਸ਼ਾਖਾ ਵਿੱਚੋਂ ਵੱਧ ਕਰੰਟ ਲੰਘਦਾ ਹੈ।\nਵਰਤੋਂ: ਐਮੀਟਰ ਵਿੱਚ ਸ਼ੰਟ ਰਜਿਸਟਰ (Shunt Resistor) ਲਗਾ ਕੇ ਵੱਡਾ ਕਰੰਟ ਮਾਪਣਾ।'
};
