import { CurriculumLesson } from '../../types';

export const ch3_lesson4_series_circuits: CurriculumLesson = {
  id: 'ch3_l4_series_circuits',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 4: Series Circuits',
  shortDescription: 'Master series circuit dynamics: identical current invariance, formal derivation of equivalent resistance, voltage and power distribution, open-circuit failure modes, and practical hardware applications.',
  estimatedMinutes: 30,
  learningObjectives: [
    'Define a series connection as an end-to-end chain sharing identical current without branching.',
    'Formally derive equivalent resistance R_eq = R1 + R2 + ... + Rn using Ohm’s Law and KVL.',
    'Calculate individual voltage drops across series components and verify that sum of drops equals source voltage.',
    'Analyze power distribution across series resistors (P = I²R) and identify which resistor dissipates the most heat.',
    'Explain the single-point failure vulnerability of series topologies (open-circuit behavior).'
  ],
  prerequisites: ['ch3_l1_what_is_a_circuit', 'ch3_l2_nodes_branches_loops', 'ch3_l3_circuit_diagrams_schematics'],
  whyItMatters: 'Series connections appear everywhere in electronics: current-limiting resistors for LEDs, series pass transistors in linear regulators, sensor voltage dividers, and battery cell stacks in electric vehicles. Understanding series behavior is foundational to all circuit design.',
  intuitionAnalogy: 'Think of water flowing through a single continuous pipe with three narrowing sections (constrictions) in line. Every drop of water that enters the first constriction must pass through the second and third constrictions without exception. The total opposition to water flow is simply the sum of all three constrictions.',
  microscopicPhysics: 'In a series circuit, charge carriers (electrons) are constrained to a single 1-dimensional conductive conduit. Due to the requirement of electrostatic bulk charge neutrality (no charge accumulation at any intermediate node, dQ/dt = 0), the rate of charge flow (current I = dq/dt) must be identically equal at every single cross-section of the series loop at every instant of time.',
  formalDefinition: 'Two or more circuit elements are in series if and only if they are connected end-to-end at single nodes such that the exact same electric current flows sequentially through each element without dividing at any junction.',
  coreTheory: 'Key governing laws of series circuits:\n1. Current Invariance: The current is identical through every element: I_total = I_1 = I_2 = ... = I_n.\n2. Equivalent Resistance: The total opposition of n series resistors is the direct algebraic sum: R_eq = ∑_{k=1}^n R_k.\n3. Voltage Distribution: Total source voltage equals the sum of individual component voltage drops: V_s = V_1 + V_2 + ... + V_n, where each drop is proportional to its resistance: V_k = I · R_k.\n4. Power Distribution: Power dissipated in each resistor is P_k = I² · R_k. In a series string, the LARGEST resistor always drops the most voltage and dissipates the most power.\n5. Failure Mode: If any single component in a series string fails open (R → ∞), total loop current immediately drops to 0 A everywhere in the circuit.',
  mathematicalModel: [
    {
      id: 'eq-ch3-4-req-series',
      name: 'Equivalent Resistance of Series Resistors',
      latex: 'R_{\\text{eq}} = \\sum_{k=1}^{n} R_k = R_1 + R_2 + R_3 + \\dots + R_n',
      plain: 'R_eq = R1 + R2 + R3 + ... + Rn',
      variables: [
        { symbol: 'R_eq', meaning: 'Total Equivalent Series Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_k', meaning: 'Resistance of individual component k', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'R_eq = 100Ω + 220Ω + 470Ω = 790 Ω',
      result: '790 Ω',
      calculatorFormulaId: 'series-resistors'
    },
    {
      id: 'eq-ch3-4-voltage-dist',
      name: 'Voltage Drop Across Series Resistor k',
      latex: 'V_k = I \\cdot R_k = V_s \\cdot \\left( \\frac{R_k}{R_{\\text{eq}}} \\right)',
      plain: 'V_k = I * R_k = V_s * (R_k / R_eq)',
      variables: [
        { symbol: 'V_k', meaning: 'Voltage Drop across Resistor k', unit: 'Volts (V)' },
        { symbol: 'V_s', meaning: 'Total Applied Source Voltage', unit: 'Volts (V)' },
        { symbol: 'R_k', meaning: 'Resistance of component k', unit: 'Ohms (Ω)' },
        { symbol: 'R_eq', meaning: 'Total Equivalent Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'V_1 = 24V * (100 / 790) = 3.04 V; V_2 = 24V * (220 / 790) = 6.68 V; V_3 = 24V * (470 / 790) = 14.28 V',
      result: '3.04V + 6.68V + 14.28V = 24.0V'
    },
    {
      id: 'eq-ch3-4-power-series',
      name: 'Power Dissipation in Series Elements',
      latex: 'P_{\\text{total}} = \\sum_{k=1}^n P_k = I^2 R_1 + I^2 R_2 + \\dots + I^2 R_n = I^2 R_{\\text{eq}}',
      plain: 'P_total = I^2 * R_eq',
      variables: [
        { symbol: 'P_total', meaning: 'Total Circuit Power Dissipation', unit: 'Watts (W)' },
        { symbol: 'I', meaning: 'Common Loop Current', unit: 'Amperes (A)' }
      ],
      workedSubstitution: 'I = 24V / 790Ω = 0.03038 A; P_total = (0.03038)^2 * 790 = 0.729 W',
      result: '0.729 Watts'
    }
  ],
  derivationSteps: [
    'Consider n resistors R1, R2, ..., Rn connected in series across a DC voltage source V_s.',
    'By the principle of charge conservation, the exact same current I flows through each resistor: I_1 = I_2 = ... = I_n = I.',
    'By Ohm’s Law, the voltage drop across each resistor is: V_1 = I·R_1, V_2 = I·R_2, ..., V_n = I·R_n.',
    'By Kirchhoff’s Voltage Law (KVL), the sum of all voltage drops must equal total applied voltage: V_s = V_1 + V_2 + ... + V_n.',
    'Substitute Ohm’s Law expressions: V_s = I·R_1 + I·R_2 + ... + I·R_n.',
    'Factor out common current I: V_s = I · (R_1 + R_2 + ... + R_n).',
    'Define equivalent resistance R_eq such that V_s = I · R_eq.',
    'Equating the two expressions yields: R_eq = R_1 + R_2 + ... + R_n (Q.E.D.).'
  ],
  assumptions: [
    'Interconnecting wires have negligible resistance relative to circuit components.',
    'Components are linear and operate within their rated thermal dissipation limits.'
  ],
  workedExample: {
    problemStatement: 'Three resistors R1 = 150 Ω, R2 = 330 Ω, and R3 = 470 Ω are connected in series across a 24.0 V DC power supply. (a) Calculate the total equivalent resistance R_eq. (b) Find the common circuit current I. (c) Determine the voltage drop across each resistor. (d) Calculate the power dissipated by each resistor and verify total power conservation.',
    givenValues: {
      'Source Voltage (V_s)': '24.0 V',
      'Resistor R1': '150 Ω',
      'Resistor R2': '330 Ω',
      'Resistor R3': '470 Ω'
    },
    stepByStepSolution: [
      'Step 1: Calculate equivalent resistance: R_eq = R1 + R2 + R3 = 150 + 330 + 470 = 950 Ω.',
      'Step 2: Calculate loop current: I = V_s / R_eq = 24.0 V / 950 Ω = 0.02526 A = 25.26 mA.',
      'Step 3: Calculate individual voltage drops: V1 = I · R1 = 0.02526 A · 150 Ω = 3.79 V; V2 = I · R2 = 0.02526 A · 330 Ω = 8.34 V; V3 = I · R3 = 0.02526 A · 470 Ω = 11.87 V.',
      'Step 4: Check KVL sum: V1 + V2 + V3 = 3.79 + 8.34 + 11.87 = 24.00 V (Exact match).',
      'Step 5: Calculate individual power dissipations: P1 = I² · R1 = (0.02526)² · 150 = 0.0957 W (95.7 mW); P2 = I² · R2 = (0.02526)² · 330 = 0.2106 W (210.6 mW); P3 = I² · R3 = (0.02526)² · 470 = 0.2999 W (299.9 mW).',
      'Step 6: Total dissipated power: P_total = P1 + P2 + P3 = 0.0957 + 0.2106 + 0.2999 = 0.6062 W (606.2 mW).',
      'Step 7: Total source power: P_source = V_s · I = 24.0 V · 0.02526 A = 0.6062 W. (Power balance verified: P_source = P_total).'
    ],
    finalAnswer: 'R_eq = 950 Ω; I = 25.26 mA; V1 = 3.79 V, V2 = 8.34 V, V3 = 11.87 V; P_total = 606.2 mW'
  },
  circuitDiagram: {
    title: 'Series Circuit with Voltage and Power Distribution',
    circuitId: 'ch3-series-circuit-distribution',
    type: 'SCHEMATIC',
    asciiDiagram: `      Current I = 25.26 mA flows continuously throughout the entire loop ===>
    +-----------------------[ R1: 150 Ω ]-----------------------+
    |                       (V1 = 3.79 V, P1 = 95.7 mW)         |
  +---+ (+)                                                     |
  |   |                                                       +---+
  | V |  DC Source (+24V)                                     |   |  R2: 330 Ω
  |   |  P_source = 606.2 mW                                  |   |  (V2 = 8.34 V)
  +---+ (-)                                                   +---+  (P2 = 210.6 mW)
    |                                                           |
    |                                                         +---+
    |                                                         |   |  R3: 470 Ω
    |                                                         |   |  (V3 = 11.87 V)
    |                                                         +---+  (P3 = 299.9 mW)
    |                                                           |
    +-----------------------------------------------------------+
      <=== Same Return Current: I = 25.26 mA (Ground 0V)`,
    schematicNodes: [
      'Node 1 (Top-Left Rail): +24.0V Supply Potential',
      'Node 2 (Top-Right): +20.21V Potential',
      'Node 3 (Mid-Right): +11.87V Potential',
      'Node 0 (Bottom Rail): 0.0V Reference Ground'
    ],
    diagramExplanation: {
      whatItRepresents: 'A 3-resistor series circuit demonstrating identical loop current, additive voltage drops, and proportional power dissipation.',
      keyParts: ['24V DC Voltage Source', 'Series Resistors R1 (150Ω), R2 (330Ω), R3 (470Ω)', 'Common Return Bus'],
      signalRelationships: 'Because all elements share the same current, each voltage drop is directly proportional to its resistance. The 470 Ω resistor takes the lion’s share of voltage (11.87V) and power (300 mW).',
      whatToNotice: 'The sum of the three voltage drops (3.79V + 8.34V + 11.87V) equals exactly the 24.0V source voltage.',
      commonMistake: 'Selecting a standard 1/4W (0.25W) resistor for R3, which will overheat because R3 dissipates 300 mW (must use a 1/2W rated resistor).'
    }
  },
  visuals: [
    {
      id: "ch3-l04-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "One string, one path: a miniature series lamp",
      caption: "In traditional series-wired lamp strings every bulb carries the same current along the single path — which is why one failed bulb can darken the whole string. This lesson makes that behaviour quantitative: one current, voltage shared.",
      photo: {
        src: "/photos/ch3-l04-mini-light.jpg",
        alt: "One string, one path: a miniature series lamp",
        fileName: "Closeup of mini-light.JPG",
        credit: "Juliancolton",
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Closeup_of_mini-light.JPG",
      },
    },
    {
      id: "ch3-l04-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "One current, three shares of voltage",
      caption: "The 24 V source drives 25.3 mA through 150 Ω, 330 Ω and 470 Ω in turn. Each resistor drops voltage in proportion to its resistance — 3.79 V, 8.34 V, 11.87 V — and the three drops rebuild the full 24 V exactly.",
      primary: true,
      diagramId: "ch3-d-series-circuit",
    },
    {
      id: "ch3-l04-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Collapse the chain",
      caption: "Series reduction is bookkeeping: add the resistances, divide the source voltage by the total to get the one current, then hand the voltage back out resistor by resistor with Ohm's law. The final check — drops summing to the source — catches most slips.",
      diagramId: "ch3-p-series-reduction",
    },
    {
      id: "ch3-l04-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Series works both ways: cells in a holder",
      caption: "These six AA cells are wired in series, so their voltages add to about 9 V while the same current flows through each. Series connection shares current and adds voltage — for sources exactly as for resistors, with the roles reversed.",
      photo: {
        src: "/photos/ch3-l04-battery-holder.jpg",
        alt: "Series works both ways: cells in a holder",
        fileName: "6x AA battery holder with DC plug.jpg",
        credit: "Limor from New York CIty, USA",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:6x_AA_battery_holder_with_DC_plug.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Lithium Battery String Stacking: In electric vehicles and laptop batteries, individual 3.7V lithium-ion cells are wired in series strings (e.g. 96S for 355V nominal) to achieve high voltage while keeping current low, reducing I²R cable heating.',
    'LED String Current Limiting: Modern LED backlights wire 10 LEDs in series with a single constant-current driver, ensuring every LED emits identical luminous intensity because they all experience the exact same current.'
  ],
  realWorldNonIdeal: [
    'Resistor tolerance (e.g. ±5%) causes actual voltage drops to vary slightly from calculated ideal values (e.g. a nominal 150 Ω resistor may physically measure between 142.5 Ω and 157.5 Ω).'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'De-energize circuit and measure total resistance across the string with DMM in Resistance (Ω) mode (reads ~950 Ω).',
      'Apply 24.0V power.',
      'Set DMM to DC Volts (V=).',
      'Measure voltage across R1: touch Red to Node 1, Black to Node 2 (reads +3.79 V).',
      'Measure voltage across R2: touch Red to Node 2, Black to Node 3 (reads +8.34 V).',
      'Measure voltage across R3: touch Red to Node 3, Black to Node 0 (reads +11.87 V).',
      'Break circuit between source and R1, insert DMM in series DC Current (mA) mode to verify I = 25.26 mA.'
    ],
    expectedReading: 'V1 = 3.79V, V2 = 8.34V, V3 = 11.87V, I = 25.3 mA.',
    safetyPrecautions: ['Verify resistor wattage ratings before applying power to prevent smoke and burns.']
  },
  commonMisconceptions: [
    {
      misconception: 'The first resistor closest to the positive battery terminal absorbs more current than the last resistor.',
      scientificReality: 'Current is the rate of charge flow through a single closed loop; it is physically identical at every point in a series string at every instant.'
    },
    {
      misconception: 'Adding more resistors in series increases the total current.',
      scientificReality: 'Adding series resistors increases the total equivalent resistance (R_eq = R1 + R2 + ...), which reduces the overall current (I = V/R_eq).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'All lights in a series decorative string go out simultaneously',
      probableCause: 'One bulb burned out, creating an open circuit (R → ∞) that stops current flow for the entire string',
      diagnosticCheck: 'Use DMM in AC/DC Voltage mode: measure across each individual bulb socket while powered. The failed bulb will drop the FULL line voltage (e.g. 120V) across its open filament.',
      remedy: 'Replace the specific open bulb showing full line voltage drop.'
    },
    {
      symptom: 'One resistor in a series chain is scorching hot while others are barely warm',
      probableCause: 'The hot resistor has significantly higher resistance than the others, absorbing most of the loop voltage and power (P = I²R)',
      diagnosticCheck: 'Measure voltage drop across each resistor; calculate P = V²/R for the hot component.',
      remedy: 'Replace the component with a higher wattage package (e.g. upgrade from 1/4W to 1W or 2W).'
    }
  ],
  hardwareApplication: 'Linear LED drivers, analog voltage dividers, battery pack series string management (BMS), and series current-limiting ballasts.',
  practiceQuestions: [
    {
      id: 'q-ch3-4-1',
      question: 'Four resistors of values 10 Ω, 22 Ω, 47 Ω, and 100 Ω are connected in series. What is the total equivalent resistance?',
      options: [
        '179 Ω',
        '100 Ω',
        '5.62 Ω',
        '240 Ω'
      ],
      correctOptionIndex: 0,
      explanation: 'For series resistors, simply add the resistances: R_eq = 10 + 22 + 47 + 100 = 179 Ω.',
      hint: 'R_eq = R1 + R2 + R3 + R4.'
    },
    {
      id: 'q-ch3-4-2',
      question: 'In a series circuit powered by a 12V supply containing a 100 Ω resistor and a 10,000 Ω resistor, which resistor dissipates more power?',
      options: [
        'The 100 Ω resistor',
        'The 10,000 Ω resistor',
        'Both dissipate the exact same power because current is the same',
        'Neither dissipates any power'
      ],
      correctOptionIndex: 1,
      explanation: 'Because series components share the identical current I, power is P = I²R. The larger resistance (10,000 Ω) dissipates 100 times more power than the 100 Ω resistor.',
      hint: 'Use P = I²R with constant current.'
    }
  ],
  challengeProblem: {
    statement: 'A string of fifty 2.4V miniature incandescent bulbs are wired in series across a 120V AC mains line. (a) What is the nominal voltage across each bulb? (b) If each bulb draws 150 mA, what is the hot resistance of each bulb and the total power consumed by the string? (c) If one bulb develops an internal short circuit (0 Ω), what happens to the voltage and current in the remaining 49 bulbs?\nMains caution: this is a paper calculation only. The string sits across 120 V AC mains — mains voltage can kill. Do not build, open or probe a mains-connected string as a beginner bench experiment; study mains circuits on paper and in simulation.',
    solutionHint: 'For (c), new total resistance is 49 × R_bulb. Current increases, which increases voltage and power in remaining bulbs, accelerating failure.',
    numericalAnswer: '(a) 2.4 V/bulb; (b) R_bulb = 16.0 Ω, P_total = 18.0 W; (c) Remaining bulbs receive 2.45 V each (I rises to 153 mA), increasing thermal stress.'
  },
  masteryCheck: {
    prompt: 'Derive the formula for equivalent resistance of n series resistors starting from Kirchhoff’s Voltage Law and Ohm’s Law. Explain why the largest resistor dissipates the most power.',
    rubricCriteria: [
      'States that current I is identical through all elements due to charge conservation.',
      'Writes KVL loop equation: V_s = V1 + V2 + ... + Vn.',
      'Substitutes Ohm’s Law V_k = I·R_k to get V_s = I·∑R_k, proving R_eq = ∑R_k.',
      'Uses P = I²R to show power is directly proportional to resistance in a series circuit.'
    ]
  },
  bookReferences: [
    {
      bookId: 'electric-circuits-nilsson',
      bookTitle: 'Electric Circuits',
      author: 'James W. Nilsson & Susan A. Riedel',
      chapter: 'Chapter 3: Simple Resistive Circuits',
      pageNumber: 62,
      sectionTitle: '3.1 Resistors in Series',
      quoteSnippet: 'When resistors are connected in series, the same current flows through each resistor. The equivalent resistance is the sum of the individual resistances.'
    }
  ],
  punjabiSummary: 'ਇੱਕ ਸੀਰੀਜ਼ ਸਰਕਟ (Series Circuit) ਵਿੱਚ ਸਾਰੇ ਪੁਰਜ਼ੇ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਲੜੀ ਵਿੱਚ ਜੁੜੇ ਹੁੰਦੇ ਹਨ।\nਮੁੱਖ ਨਿਯਮ:\n1. ਕਰੰਟ ਸਾਰੇ ਪੁਰਜ਼ਿਆਂ ਵਿੱਚੋਂ ਬਿਲਕੁਲ ਇੱਕੋ ਜਿਹਾ (Same Current) ਲੰਘਦਾ ਹੈ: I_total = I_1 = I_2 = ...\n2. ਕੁੱਲ ਵਿਰੋਧ (Equivalent Resistance) ਸਾਰੇ ਰਜਿਸਟਰਾਂ ਦਾ ਜੋੜ ਹੁੰਦਾ ਹੈ: R_eq = R1 + R2 + R3 + ...\n3. ਵੋਲਟੇਜ ਵੰਡ (Voltage Distribution): ਵੱਡਾ ਰਜਿਸਟਰ ਜ਼ਿਆਦਾ ਵੋਲਟੇਜ ਡ੍ਰੌਪ ਲੈਂਦਾ ਹੈ (V = I · R) ਅਤੇ ਸਭ ਤੋਂ ਵੱਧ ਗਰਮੀ ਪੈਦਾ ਕਰਦਾ ਹੈ (P = I²R)।\n4. ਜੇਕਰ ਸੀਰੀਜ਼ ਵਿੱਚੋਂ ਇੱਕ ਵੀ ਪੁਰਜ਼ਾ ਖਰਾਬ (Open) ਹੋ ਜਾਵੇ, ਤਾਂ ਪੂਰੇ ਸਰਕਟ ਦਾ ਕਰੰਟ ਤੁਰੰਤ ਜ਼ੀਰੋ ਹੋ ਜਾਂਦਾ ਹੈ।'
};
