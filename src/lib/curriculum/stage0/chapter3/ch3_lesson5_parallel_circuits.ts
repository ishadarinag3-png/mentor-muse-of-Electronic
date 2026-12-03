import { CurriculumLesson } from '../../types';

export const ch3_lesson5_parallel_circuits: CurriculumLesson = {
  id: 'ch3_l5_parallel_circuits',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 5: Parallel Circuits',
  shortDescription: 'Master parallel circuit dynamics: common voltage invariance, formal derivation of equivalent resistance and conductance, branch current division, power dissipation, and independent branch reliability.',
  estimatedMinutes: 30,
  learningObjectives: [
    'Define a parallel connection as multiple branches connected across the exact same pair of common electrical nodes.',
    'Formally derive equivalent resistance 1/R_eq = 1/R1 + 1/R2 + ... + 1/Rn using Ohm’s Law and KCL.',
    'Explain the physical mechanism of why adding parallel branches always decreases total equivalent resistance.',
    'Calculate branch currents (I_k = V/R_k) and total source current (I_total = ∑ I_k).',
    'Analyze power distribution (P = V²/R) and contrast independent branch operation with series single-point failure.'
  ],
  prerequisites: ['ch3_l1_what_is_a_circuit', 'ch3_l2_nodes_branches_loops', 'ch3_l4_series_circuits'],
  whyItMatters: 'Parallel topology is the universal foundation of electrical power distribution: household AC outlets, automotive 12V electrical systems, computer power planes, and industrial motor buses are all wired in parallel so that every appliance receives the full rated voltage independently.',
  intuitionAnalogy: 'Think of toll booths on a busy highway: a single open toll booth creates a major bottleneck (high resistance). Opening a second and third toll booth side-by-side provides additional parallel lanes for cars, drastically reducing overall traffic congestion (lower total resistance), even if one lane is narrower than the others.',
  microscopicPhysics: 'In a parallel network, all branches connect directly across the identical pair of equipotential conductors. Consequently, the microscopic electric field line integral ∫ E · dl is identical along every branch, meaning each branch experiences the exact same electrostatic potential difference V. Adding another conductive path introduces additional free charge carriers and cross-sectional area, increasing the total rate of charge transfer (I_total = dq_total/dt) for the same applied potential.',
  formalDefinition: 'Two or more circuit elements or branches are connected in parallel if and only if their terminals are connected across the exact same pair of common electrical nodes, such that the identical voltage appears across every branch.',
  coreTheory: 'Key governing laws of parallel circuits:\n1. Voltage Invariance: The voltage is identical across every parallel branch: V_s = V_1 = V_2 = ... = V_n.\n2. Total Current Summation: By KCL, total current entering the node equals the sum of branch currents: I_total = I_1 + I_2 + ... + I_n.\n3. Equivalent Conductance & Resistance: Total conductance is the direct sum: G_eq = G_1 + G_2 + ... + G_n. In terms of resistance: 1/R_eq = 1/R_1 + 1/R_2 + ... + 1/R_n.\n4. Fundamental Inequality: The equivalent resistance of a parallel network is ALWAYS strictly less than the smallest individual branch resistance (R_eq < min(R_1, R_2, ..., R_n)).\n5. Power Distribution: Power dissipated in each branch is P_k = V²/R_k. In a parallel network, the SMALLEST resistor draws the most current and dissipates the most power.\n6. Independent Operation: Disconnecting or opening one branch does not affect the voltage or current in the remaining parallel branches.',
  mathematicalModel: [
    {
      id: 'eq-ch3-5-req-parallel',
      name: 'General Parallel Equivalent Resistance',
      latex: '\\frac{1}{R_{\\text{eq}}} = \\sum_{k=1}^n \\frac{1}{R_k} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\dots + \\frac{1}{R_n}',
      plain: '1/R_eq = 1/R1 + 1/R2 + ... + 1/Rn',
      variables: [
        { symbol: 'R_eq', meaning: 'Total Equivalent Parallel Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_k', meaning: 'Resistance of individual parallel branch k', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: '1/R_eq = 1/100 + 1/200 + 1/600 = 0.010 + 0.005 + 0.00167 = 0.01667 S => R_eq = 60.0 Ω',
      result: '60.0 Ω',
      calculatorFormulaId: 'parallel_resistors'
    },
    {
      id: 'eq-ch3-5-two-resistors',
      name: 'Two-Resistor Product-Over-Sum Formula',
      latex: 'R_{\\text{eq}} = \\frac{R_1 R_2}{R_1 + R_2}',
      plain: 'R_eq = (R1 * R2) / (R1 + R2)',
      variables: [
        { symbol: 'R_eq', meaning: 'Equivalent Resistance of Two Parallel Resistors', unit: 'Ohms (Ω)' },
        { symbol: 'R_1', meaning: 'First Branch Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_2', meaning: 'Second Branch Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'R_eq = (300 * 600) / (300 + 600) = 180,000 / 900 = 200 Ω',
      result: '200 Ω'
    },
    {
      id: 'eq-ch3-5-equal-resistors',
      name: 'N Equal Parallel Resistors',
      latex: 'R_{\\text{eq}} = \\frac{R}{N}',
      plain: 'R_eq = R / N',
      variables: [
        { symbol: 'R_eq', meaning: 'Equivalent Resistance of N Identical Resistors', unit: 'Ohms (Ω)' },
        { symbol: 'R', meaning: 'Resistance of Each Identical Resistor', unit: 'Ohms (Ω)' },
        { symbol: 'N', meaning: 'Number of Parallel Branches', unit: 'Dimensionless Count' }
      ],
      workedSubstitution: 'Four 100 Ω resistors in parallel: R_eq = 100 / 4 = 25.0 Ω',
      result: '25.0 Ω'
    }
  ],
  derivationSteps: [
    'Consider n resistors R1, R2, ..., Rn connected across a common DC voltage source V_s.',
    'By definition of parallel connection, the voltage across each resistor is identically V_s: V_1 = V_2 = ... = V_n = V_s.',
    'By Ohm’s Law, the current through each individual branch is: I_1 = V_s / R_1, I_2 = V_s / R_2, ..., I_n = V_s / R_n.',
    'By Kirchhoff’s Current Law (KCL) at the common positive node: I_total = I_1 + I_2 + ... + I_n.',
    'Substitute Ohm’s Law: I_total = (V_s / R_1) + (V_s / R_2) + ... + (V_s / R_n).',
    'Factor out V_s: I_total = V_s · [ (1/R_1) + (1/R_2) + ... + (1/R_n) ].',
    'Define equivalent resistance R_eq such that I_total = V_s / R_eq = V_s · (1/R_eq).',
    'Equating terms proves: 1/R_eq = 1/R_1 + 1/R_2 + ... + 1/R_n (Q.E.D.).'
  ],
  assumptions: [
    'Bus rails and interconnecting conductors have zero parasitic resistance.',
    'Voltage source can supply total requested current without internal voltage sag.'
  ],
  workedExample: {
    problemStatement: 'A 12.0 V DC power rail powers three parallel loads: R1 = 30.0 Ω (Indicator Lamp), R2 = 20.0 Ω (Cooling Fan), and R3 = 60.0 Ω (Sensor Module). (a) Calculate the total equivalent resistance R_eq of the network. (b) Find the individual branch currents I1, I2, I3. (c) Find the total supply current I_total. (d) Calculate the power dissipated in each branch and total power delivered by the 12V supply. (e) If the cooling fan (R2) is unplugged, what happens to the currents in R1 and R3?',
    givenValues: {
      'Supply Voltage (V_s)': '12.0 V',
      'Branch R1 (Lamp)': '30.0 Ω',
      'Branch R2 (Fan)': '20.0 Ω',
      'Branch R3 (Sensor)': '60.0 Ω'
    },
    stepByStepSolution: [
      'Step 1: Calculate equivalent conductance G_eq = 1/R1 + 1/R2 + 1/R3 = (1/30) + (1/20) + (1/60) = (2/60) + (3/60) + (1/60) = 6/60 = 0.100 Siemens.',
      'Step 2: Calculate equivalent resistance: R_eq = 1 / G_eq = 1 / 0.100 S = 10.0 Ω (Notice that 10.0 Ω is less than the smallest branch resistance 20.0 Ω).',
      'Step 3: Calculate individual branch currents: I1 = V_s / R1 = 12.0 V / 30.0 Ω = 0.400 A (400 mA); I2 = V_s / R2 = 12.0 V / 20.0 Ω = 0.600 A (600 mA); I3 = V_s / R3 = 12.0 V / 60.0 Ω = 0.200 A (200 mA).',
      'Step 4: Calculate total supply current: I_total = I1 + I2 + I3 = 0.400 + 0.600 + 0.200 = 1.200 A. Check using Ohm’s Law: I_total = V_s / R_eq = 12.0 V / 10.0 Ω = 1.200 A (Exact match).',
      'Step 5: Calculate individual power dissipations: P1 = V² / R1 = 144 / 30 = 4.80 W; P2 = V² / R2 = 144 / 20 = 7.20 W; P3 = V² / R3 = 144 / 60 = 2.40 W.',
      'Step 6: Total power: P_total = P1 + P2 + P3 = 4.80 + 7.20 + 2.40 = 14.40 W. Check: P_source = V_s · I_total = 12.0 V · 1.20 A = 14.40 W.',
      'Step 7: If R2 is unplugged (open circuit), I1 remains exactly 0.400 A and I3 remains exactly 0.200 A because both branches still experience 12.0V. Total current simply drops from 1.200 A to 0.600 A.'
    ],
    finalAnswer: 'R_eq = 10.0 Ω; Branch Currents: I1 = 400 mA, I2 = 600 mA, I3 = 200 mA; Total Current I_total = 1.20 A; Total Power = 14.4 W'
  },
  circuitDiagram: {
    title: 'Parallel Circuit Network Showing Branch Currents and Power Flow',
    circuitId: 'ch3-parallel-circuit-distribution',
    type: 'SCHEMATIC',
    asciiDiagram: `      [ Common Positive Bus: +12.0 V ]
      +-------------------+-------------------+-------------------+
      | I_total = 1.20A   |                   |                   |
    +---+ (+)          | I1 = 0.40A        | I2 = 0.60A        | I3 = 0.20A
    |   |              v                   v                   v
    | V | 12V        +---+               +---+               +---+
    |   | Source     |   | R1: 30 Ω      |   | R2: 20 Ω      |   | R3: 60 Ω
    +---+ (-)        |   | (P1=4.8W)     |   | (P2=7.2W)     |   | (P3=2.4W)
      |              +---+               +---+               +---+
      |                |                   |                   |
      +----------------+-------------------+-------------------+
      [ Common Negative Return Bus: Ground 0.0 V ]
        <=== Total Return Current: I_total = 1.20 A`,
    schematicNodes: [
      'Node 1 (Top Common Rail): +12.0V across all three branch inputs',
      'Node 0 (Bottom Common Rail): 0.0V Reference Ground for all branch outputs'
    ],
    diagramExplanation: {
      whatItRepresents: 'A 3-branch parallel network showing equal voltage distribution across all branches and current dividing inversely with resistance.',
      keyParts: ['12V DC Voltage Source', 'Branch 1 Resistor R1 (30Ω)', 'Branch 2 Resistor R2 (20Ω)', 'Branch 3 Resistor R3 (60Ω)', 'Common Supply and Return Buses'],
      signalRelationships: 'Every branch sees exactly 12.0V. The lowest resistance branch (R2 = 20Ω) draws the largest current (600 mA) and dissipates the most power (7.2W).',
      whatToNotice: 'Equivalent resistance (10.0 Ω) is lower than any single branch resistance, because each additional branch opens a new path for charge.',
      commonMistake: 'Using the two-resistor formula R1·R2/(R1+R2) by multiplying all three together on top and adding them on bottom (this is mathematically invalid for 3+ resistors).'
    }
  },
  visuals: [
    {
      id: "ch3-l05-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Many lamps, one supply: a chandelier",
      caption: "Every lamp in this chandelier connects across the same mains voltage, and each draws its own current independently — switch one off and the rest burn unchanged. That independence is the signature of the parallel connection this lesson analyses.",
      photo: {
        src: "/photos/ch3-l05-chandelier.jpg",
        alt: "Many lamps, one supply: a chandelier",
        fileName: "Baccarat Chandelier in Tokyo-trimmed 3.jpg",
        credit: "Kakidai",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Baccarat_Chandelier_in_Tokyo-trimmed_3.jpg",
      },
    },
    {
      id: "ch3-l05-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Three branches, one voltage",
      caption: "The 30 Ω, 20 Ω and 60 Ω branches all sit across the full 12 V, so their currents are 0.40 A, 0.60 A and 0.20 A — set by each branch alone. At the rail the currents add: 1.20 A leaves the source and 1.20 A returns.",
      primary: true,
      diagramId: "ch3-d-parallel-circuit",
    },
    {
      id: "ch3-l05-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Reduce by currents",
      caption: "Parallel problems are solved through the currents: same voltage everywhere, branch currents from Ohm's law, total current by addition, and the equivalent resistance from V divided by I_total. The equivalent (10 Ω) is always smaller than the smallest branch.",
      diagramId: "ch3-p-parallel-reduction",
    },
    {
      id: "ch3-l05-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Parallel on the road: car headlights",
      caption: "Headlamps are wired in parallel across the 12 V battery so each gets full voltage and full brightness — and so one failed bulb never darkens the other. This mechanic is replacing a 12 V halogen bulb, the load of one such branch.",
      photo: {
        src: "/photos/ch3-l05-headlight-bulb.jpg",
        alt: "Parallel on the road: car headlights",
        fileName: "045 Replacing car headlight bulb - HIR2 type 12V halogen lightbulb for Toyota Auris.jpg",
        credit: "Marek Ślusarczyk (Tupungato) Photo portfolio",
        license: "CC BY 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:045_Replacing_car_headlight_bulb_-_HIR2_type_12V_halogen_lightbulb_for_Toyota_Auris.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Household Mains Wiring: All wall outlets and ceiling lights in a house are wired in parallel across 120V (or 230V) AC mains. Turning off a bedroom lamp does not turn off the kitchen refrigerator.',
    'Current Shunt Resistor Arrays: High-power current sensing applications place several low-value precision resistors (e.g. four 0.01 Ω 2512 SMD resistors) in parallel to reduce equivalent resistance to 0.0025 Ω while increasing power rating 4×.'
  ],
  realWorldNonIdeal: [
    'Power bus trace resistance causes slight voltage drops along the length of a long PCB rail, so loads located far from the power supply see slightly lower voltage than loads close to the supply (IR drop).'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Set DMM to DC Volts (V=). Measure voltage across R1, R2, and R3: verify all three read identical +12.00 V.',
      'Set DMM to DC Current (10A jack).',
      'Break Branch 1 and insert DMM in series with R1: verify I1 = 0.40 A.',
      'Break Branch 2 and insert DMM in series with R2: verify I2 = 0.60 A.',
      'Break Branch 3 and insert DMM in series with R3: verify I3 = 0.20 A.',
      'Break main positive feeder line from power supply: verify I_total = 1.20 A.'
    ],
    expectedReading: 'Branch voltages all 12.0V; sum of branch currents equals total supply current (0.4A + 0.6A + 0.2A = 1.2A).',
    safetyPrecautions: ['Ensure DMM current leads are moved back to Voltage jack immediately after current measurements.']
  },
  commonMisconceptions: [
    {
      misconception: 'Adding more parallel resistors increases the total resistance because there are more resistors.',
      scientificReality: 'Adding parallel branches adds more pathways for charge carriers, which increases total conductance and ALWAYS decreases total equivalent resistance.'
    },
    {
      misconception: 'The product-over-sum formula R1·R2/(R1+R2) can be extended to 3 resistors as R1·R2·R3/(R1+R2+R3).',
      scientificReality: 'This is mathematically false. For 3 resistors: R_eq = (R1·R2·R3) / (R1·R2 + R2·R3 + R1·R3). Always use 1/R_eq = 1/R1 + 1/R2 + 1/R3.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Total circuit current is twice what was expected, and power supply enters current limiting',
      probableCause: 'An uncalculated or defective low-resistance component is connected in parallel with the main load',
      diagnosticCheck: 'Disconnect parallel branches one at a time while monitoring supply current. When the rogue branch is disconnected, current will drop to normal.',
      remedy: 'Inspect the rogue branch for shorted bypass capacitors or incorrect resistor values.'
    },
    {
      symptom: 'One load in a parallel bus does not operate, but all other loads operate perfectly',
      probableCause: 'Open circuit in that specific branch (blown local fuse, bad solder joint, broken lead)',
      diagnosticCheck: 'Measure voltage across the defective component terminals. If 0V, the open is in the feed wire; if 12V, the component itself has failed open internally.',
      remedy: 'Repair the branch feed conductor or replace the failed open component.'
    }
  ],
  hardwareApplication: 'AC mains branch circuits, automotive fuse blocks, multi-rail motherboard power distribution, and paralleled SMD power resistors.',
  practiceQuestions: [
    {
      id: 'q-ch3-5-1',
      question: 'Two resistors of 100 Ω and 300 Ω are connected in parallel. What is their exact equivalent resistance?',
      options: [
        '400 Ω',
        '75.0 Ω',
        '200 Ω',
        '50.0 Ω'
      ],
      correctOptionIndex: 1,
      explanation: 'Using the product-over-sum formula: R_eq = (100 · 300) / (100 + 300) = 30,000 / 400 = 75.0 Ω.',
      hint: 'R_eq = (R1 · R2) / (R1 + R2).'
    },
    {
      id: 'q-ch3-5-2',
      question: 'In a parallel circuit with a 10 Ω resistor and a 1000 Ω resistor connected across a 10V source, which resistor dissipates more power?',
      options: [
        'The 10 Ω resistor',
        'The 1000 Ω resistor',
        'Both dissipate the same power',
        'Power cannot be determined without current'
      ],
      correctOptionIndex: 0,
      explanation: 'Because both resistors experience the identical 10V, power is P = V²/R. The 10 Ω resistor dissipates 100/10 = 10 Watts, while the 1000 Ω resistor dissipates only 100/1000 = 0.1 Watt. The smaller resistor dissipates 100× more power!',
      hint: 'Use P = V²/R with constant voltage.'
    }
  ],
  challengeProblem: {
    statement: 'An engineer needs an exact 12.0 Ω high-power resistor, but only has standard 50.0 Ω 10-Watt resistors in the laboratory stockroom. (a) How many 50.0 Ω resistors must be connected in parallel, and what additional trimming resistor in parallel is required to reach exactly 12.0 Ω? (b) If the combined 12.0 Ω network carries 2.0 A of current, what is the power dissipated in each 50 Ω resistor?',
    solutionHint: 'Four 50 Ω resistors in parallel give 12.5 Ω. To reach 12.0 Ω from 12.5 Ω, solve 1/12 = 1/12.5 + 1/R_trim.',
    numericalAnswer: '(a) Four 50 Ω resistors in parallel with a 300 Ω trimming resistor; (b) Network voltage V = 24.0 V; each 50 Ω resistor dissipates P = 24²/50 = 11.52 W. RATING CHECK — never skip this step: the stock resistors are rated 10 W, and 11.52 W is 115% of that rating, so as set this network must NOT be run continuously at 2.0 A — every 50 Ω part would be over its stated rating. The 50 Ω parts reach exactly 10 W at V = √(10 W · 50 Ω) = 22.36 V, so the maximum safe network current is I_max = 22.36 V / 12.0 Ω ≈ 1.86 A. A worked answer is not complete until dissipation has been checked against the part’s rating.'
  },
  masteryCheck: {
    prompt: 'Derive the formula 1/R_eq = ∑(1/R_k) for parallel resistors using Kirchhoff’s Current Law and Ohm’s Law. Explain why adding more parallel branches always decreases total equivalent resistance.',
    rubricCriteria: [
      'States that voltage V is identical across all parallel branches.',
      'Writes KCL equation at the common node: I_total = I1 + I2 + ... + In.',
      'Substitutes Ohm’s Law I_k = V/R_k to get I_total = V · ∑(1/R_k).',
      'Concludes that 1/R_eq = ∑(1/R_k).',
      'Explains physically that each additional parallel branch provides an additional conductive path for charge carriers.'
    ]
  },
  bookReferences: [
    {
      bookId: 'fundamentals-electric-circuits',
      bookTitle: 'Fundamentals of Electric Circuits',
      author: 'Charles K. Alexander & Matthew N. O. Sadiku',
      chapter: 'Chapter 2: Elementary Circuit Laws',
      pageNumber: 45,
      sectionTitle: '2.5 Resistors in Parallel and Current Division',
      quoteSnippet: 'Resistors in parallel share the same voltage across their terminals. The equivalent resistance of parallel resistors is always smaller than the resistance of the smallest resistor in the combination.'
    }
  ],
  punjabiSummary: 'ਇੱਕ ਪੈਰਲਲ ਸਰਕਟ (Parallel Circuit) ਵਿੱਚ ਸਾਰੇ ਪੁਰਜ਼ੇ ਇੱਕੋ ਜਿਹੇ ਦੋ ਨੋਡਾਂ ਵਿਚਕਾਰ ਜੁੜੇ ਹੁੰਦੇ ਹਨ।\nਮੁੱਖ ਨਿਯਮ:\n1. ਵੋਲਟੇਜ ਸਾਰੀਆਂ ਸ਼ਾਖਾਵਾਂ (branches) ਉੱਤੇ ਬਿਲਕੁਲ ਇੱਕੋ ਜਿਹੀ ਰਹਿੰਦੀ ਹੈ: V_s = V_1 = V_2 = ...\n2. ਕੁੱਲ ਕਰੰਟ ਸਾਰੀਆਂ ਸ਼ਾਖਾਵਾਂ ਦੇ ਕਰੰਟਾਂ ਦਾ ਜੋੜ ਹੁੰਦਾ ਹੈ (KCL): I_total = I_1 + I_2 + ...\n3. ਕੁੱਲ ਵਿਰੋਧ (Equivalent Resistance): 1/R_eq = 1/R1 + 1/R2 + 1/R3 + ...\n4. ਦੋ ਰਜਿਸਟਰਾਂ ਲਈ ਸ਼ਾਰਟਕੱਟ: R_eq = (R1 · R2) / (R1 + R2)\n5. ਪੈਰਲਲ ਵਿੱਚ ਨਵੀਂ ਸ਼ਾਖਾ ਜੋੜਨ ਨਾਲ ਕੁੱਲ ਵਿਰੋਧ ਹਮੇਸ਼ਾ ਘੱਟਦਾ ਹੈ ਕਿਉਂਕਿ ਇਲੈਕਟ੍ਰੌਨਾਂ ਨੂੰ ਲੰਘਣ ਲਈ ਨਵਾਂ ਰਸਤਾ ਮਿਲ ਜਾਂਦਾ ਹੈ।\n6. ਜੇਕਰ ਇੱਕ ਬਲਬ ਖਰਾਬ (ਬੰਦ) ਹੋ ਜਾਵੇ, ਤਾਂ ਬਾਕੀ ਬਲਬ ਆਮ ਵਾਂਗ ਜਗਦੇ ਰਹਿੰਦੇ ਹਨ (ਜਿਵੇਂ ਘਰਾਂ ਦੀ ਵਾਇਰਿੰਗ)।'
};
