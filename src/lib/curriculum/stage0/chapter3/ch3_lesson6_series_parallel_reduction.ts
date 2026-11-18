import { CurriculumLesson } from '../../types';

export const ch3_lesson6_series_parallel_reduction: CurriculumLesson = {
  id: 'ch3_l6_series_parallel_reduction',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 6: Series-Parallel Circuit Reduction',
  shortDescription: 'Master systematic network simplification: step-by-step series-parallel reduction, ladder network analysis, balanced Wheatstone bridges, schematic redrawing strategies, and full back-substitution to solve all branch voltages and currents.',
  estimatedMinutes: 35,
  learningObjectives: [
    'Identify purely series and purely parallel sub-circuits within complex combined resistor networks.',
    'Execute systematic inside-out (deepest sub-circuit first) network reductions down to a single equivalent resistance R_eq.',
    'Perform complete back-substitution to calculate every individual component voltage, current, and power dissipation.',
    'Analyze resistive ladder networks (including R-2R ladder architectures used in DACs).',
    'Recognize bridge networks, test for the balanced bridge condition (R1·R4 = R2·R3), and solve bridge branch currents.'
  ],
  prerequisites: ['ch3_l4_series_circuits', 'ch3_l5_parallel_circuits'],
  whyItMatters: 'Real electronic circuits rarely consist of pure series or pure parallel connections. They are combined series-parallel topologies. Mastering reduction and back-substitution is the cornerstone of circuit debugging, sensor interface design, and power budget estimation.',
  intuitionAnalogy: 'Think of simplifying an algebraic equation with nested parentheses: [A + (B || (C + D))]. You start at the innermost parentheses (the deepest series pair), reduce it to a single value, combine that with the parallel neighbor, and work outward step-by-step until only one single total resistance remains.',
  microscopicPhysics: 'At every step of reduction, replacing a sub-network with its equivalent resistance R_eq preserves the exact terminal voltage and current characteristics. The macroscopic charge influx and potential drop at the bounding node pair remain strictly identical, allowing the rest of the circuit to behave as if the entire sub-network were a single physical resistor.',
  formalDefinition: 'Series-parallel circuit reduction is an iterative algorithmic technique wherein contiguous purely series or purely parallel two-terminal sub-networks are replaced by single equivalent impedances until the entire passive network connected to the source is reduced to a single equivalent resistance R_eq.',
  coreTheory: 'The Systematic 4-Step Reduction Algorithm:\n1. Identify Innermost Combinations: Scan the schematic from the point furthest away from the energy source. Look for two components connected in pure series (sharing a node with NO other connections) or pure parallel (sharing both terminal nodes).\n2. Replace & Redraw: Replace the identified pair with its single calculated equivalent value (R_series = R_a + R_b or R_parallel = R_a·R_b/(R_a + R_b)). Redraw the simplified schematic.\n3. Repeat to Single R_eq: Continue iteratively collapsing pairs until only one single equivalent resistance R_eq is connected across the source.\n4. Back-Substitution: Calculate total source current I_total = V_s / R_eq. Then work BACKWARDS through the redrawn schematics step-by-step, applying Ohm’s Law, KVL, and KCL to uncover every intermediate node voltage and branch current.',
  mathematicalModel: [
    {
      id: 'eq-ch3-6-ladder-req',
      name: 'R-2R Ladder Input Resistance',
      latex: 'R_{\\text{in}} = R \\quad \\text{for an infinite } R\\text{-}2R \\text{ ladder, or one terminated so the final node presents } 2R \\parallel 2R = R',
      plain: 'R_in = R for an infinite R-2R ladder, or one terminated so the final node presents 2R || 2R = R',
      variables: [
        { symbol: 'R_in', meaning: 'Input Equivalent Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R', meaning: 'Series Element Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'With R = 10 kΩ and 2R = 20 kΩ: R_in = 10 kΩ exactly — exact only under that end condition; with a single plain 2R end load instead, the halving is no longer exact',
      result: '10.0 kΩ'
    },
    {
      id: 'eq-ch3-6-bridge-balance',
      name: 'Wheatstone Bridge Balance Condition',
      latex: '\\frac{R_1}{R_3} = \\frac{R_2}{R_4} \\iff R_1 R_4 = R_2 R_3 \\implies V_{\\text{bridge}} = 0\\text{ V}',
      plain: 'R1 * R4 = R2 * R3 => V_bridge = 0 V',
      variables: [
        { symbol: 'R_1, R_2', meaning: 'Top Bridge Resistor Arms', unit: 'Ohms (Ω)' },
        { symbol: 'R_3, R_4', meaning: 'Bottom Bridge Resistor Arms', unit: 'Ohms (Ω)' },
        { symbol: 'V_bridge', meaning: 'Differential Potential across Bridge Center Nodes', unit: 'Volts (V)' }
      ],
      workedSubstitution: 'R1=1k, R4=4k => 4M; R2=2k, R3=2k => 4M => V_bridge = 0.0V',
      result: '0.00 Volts (Balanced)'
    }
  ],
  derivationSteps: [
    'Given a source V_s connected to R1 in series with the parallel combination of (R2 + R3) and R4.',
    'Step 1 (Innermost): Resistors R2 and R3 are in pure series: R_23 = R2 + R3.',
    'Step 2: R_23 is in pure parallel with R4: R_p = (R_23 · R4) / (R_23 + R4).',
    'Step 3: R1 is in pure series with R_p: R_eq = R1 + R_p.',
    'Step 4 (Back-sub): Total current I_total = V_s / R_eq. Voltage across R1: V1 = I_total · R1. Voltage across parallel block: V_p = V_s - V1. Branch current through R4: I4 = V_p / R4. Branch current through (R2+R3): I_23 = V_p / R_23.'
  ],
  assumptions: [
    'Linear time-invariant lumped resistors with negligible interconnect resistance.',
    'No dependent sources or non-planar bridge cross-connections that violate two-terminal reduction.'
  ],
  workedExample: {
    problemStatement: 'Analyze the circuit shown in the diagram: A 36.0 V DC power supply is connected to a network consisting of R1 = 12.0 Ω, R2 = 40.0 Ω, R3 = 60.0 Ω, R4 = 16.0 Ω, and R5 = 20.0 Ω. (a) Reduce the circuit step-by-step to find total equivalent resistance R_eq. (b) Find total source current I_total. (c) Perform full back-substitution to calculate the voltage drop and current for every single resistor. (d) Verify total power conservation.',
    givenValues: {
      'Source Voltage (V_s)': '36.0 V',
      'R1 (Series Input)': '12.0 Ω',
      'R2 (Parallel Top)': '40.0 Ω',
      'R3 (Parallel Bottom)': '60.0 Ω',
      'R4 (Series Bridge)': '16.0 Ω',
      'R5 (Final Shunt)': '20.0 Ω'
    },
    stepByStepSolution: [
      'Step 1 (Innermost Parallel): R2 (40 Ω) and R3 (60 Ω) are in pure parallel across Node B and Node C: R_23 = (40 · 60) / (40 + 60) = 2400 / 100 = 24.0 Ω.',
      'Step 2 (Series Combination): R_23 (24 Ω) is in pure series with R4 (16 Ω): R_234 = R_23 + R4 = 24.0 + 16.0 = 40.0 Ω.',
      'Step 3 (Parallel Combination): R_234 (40 Ω) is in pure parallel with R5 (20 Ω) across Node B and Ground: R_p = (40 · 20) / (40 + 20) = 800 / 60 = 13.333 Ω.',
      'Step 4 (Total Equivalent): R1 (12 Ω) is in series with R_p: R_eq = R1 + R_p = 12.0 + 13.333 = 25.333 Ω = 76/3 Ω.',
      'Step 5 (Total Current): I_total = V_s / R_eq = 36.0 V / (76/3 Ω) = 108 / 76 = 1.421 A.',
      'Step 6 (Back-Substitution for R1 and Node B): V1 = I_total · R1 = 1.421 A · 12.0 Ω = 17.05 V. Potential at Node B: V_B = V_s - V1 = 36.0 - 17.05 = 18.95 V.',
      'Step 7 (Branch Currents from Node B): Current through R5: I5 = V_B / R5 = 18.95 V / 20.0 Ω = 0.947 A. Current entering branch 234: I_234 = V_B / R_234 = 18.95 V / 40.0 Ω = 0.474 A. Check KCL at Node B: 0.947 A + 0.474 A = 1.421 A (Matches I_total).',
      'Step 8 (Sub-Branch Voltages and Currents): Voltage across parallel pair R2||R3: V_23 = I_234 · R_23 = 0.474 A · 24.0 Ω = 11.37 V. Current through R2: I2 = 11.37 V / 40.0 Ω = 0.284 A. Current through R3: I3 = 11.37 V / 60.0 Ω = 0.190 A. Check KCL: 0.284 A + 0.190 A = 0.474 A. Voltage across R4: V4 = I_234 · R4 = 0.474 A · 16.0 Ω = 7.58 V. Check KVL: 11.37 V + 7.58 V = 18.95 V (Matches V_B).',
      'Step 9 (Power Verification): P_source = 36.0 V · 1.421 A = 51.16 W. Total dissipated: P1 = (1.421)²·12 = 24.23W; P2 = (0.284)²·40 = 3.23W; P3 = (0.190)²·60 = 2.17W; P4 = (0.474)²·16 = 3.59W; P5 = (0.947)²·20 = 17.94W. Sum = 24.23 + 3.23 + 2.17 + 3.59 + 17.94 = 51.16 W.'
    ],
    finalAnswer: 'R_eq = 25.33 Ω; I_total = 1.421 A; V1=17.05V, V2=11.37V, V3=11.37V, V4=7.58V, V5=18.95V; Total Power = 51.16 W'
  },
  circuitDiagram: {
    title: 'Series-Parallel Resistive Reduction Network',
    circuitId: 'ch3-series-parallel-reduction-diag',
    type: 'SCHEMATIC',
    asciiDiagram: `      [ +36V ]------+-----[ R1: 12 Ω ]-----+ [ Node B: 18.95V ]
                    |                      |
                  +---+                  +---+------------------+
                  |   |                  |   |                  |
             (Vs) |   |             (R5) |   | (20 Ω)      +----+----+
                  |   |                  |   |             |         |
                  +---+                  +---+        (R2) |    (R3) |
                    |                      |          40 Ω |    60 Ω |
                    |                      |               |         |
                    |                      |               +----+----+ [ Node C: 7.58V ]
                    |                      |                    |
                    |                      |               +----+----+
                    |                      |               |  (R4)   | 16 Ω
                    |                      |               +----+----+
                    |                      |                    |
      [ Ground 0V ]-+----------------------+--------------------+`,
    schematicNodes: [
      'Node A: Supply Positive +36.0V',
      'Node B: Main Distribution Junction +18.95V',
      'Node C: Intermediate Bridge Node +7.58V',
      'Node 0: Reference Ground 0.0V'
    ],
    diagramExplanation: {
      whatItRepresents: 'A multi-loop resistive network illustrating how parallel pairs (R2||R3) are resolved before series additions and final source reduction.',
      keyParts: ['Supply Source (36V)', 'Input Series Resistor R1', 'Shunt Resistor R5', 'Parallel Sub-block R2 and R3', 'Branch Series Resistor R4'],
      signalRelationships: 'R2 and R3 share Nodes B and C in pure parallel. Their combination (24Ω) sits in pure series with R4 (16Ω), forming a 40Ω branch in parallel with R5 (20Ω).',
      whatToNotice: 'Never try to combine R1 in parallel with R5 directly, because current through R1 must also supply the R2-R3-R4 branch.',
      commonMistake: 'Misidentifying R1 and R5 as parallel; they do not share both nodes.'
    }
  },
  visuals: [
    {
      id: "ch3-l06-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Networks you can touch: resistors on a breadboard",
      caption: "Real resistor networks rarely line up as pure series or pure parallel — they nest, like the parts on this breadboard. The skill of this lesson is spotting the inner groups and collapsing them one stage at a time.",
      photo: {
        src: "/photos/ch3-l06-breadboard-resistors.jpg",
        alt: "Networks you can touch: resistors on a breadboard",
        fileName: "Breadboard and resistors.jpg",
        credit: "Toluaj",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Breadboard_and_resistors.jpg",
      },
    },
    {
      id: "ch3-l06-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "A nested network, with its node voltages",
      caption: "From node B, current can dive through R5 alone or through the R2–R3 parallel pair and then R4 — two routes in parallel, fed through R1 in series. The marked node voltages (18.95 V and 7.58 V) are what the staged reduction predicts, and they are how you would check the circuit with a meter.",
      primary: true,
      diagramId: "ch3-d-series-parallel-network",
    },
    {
      id: "ch3-l06-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Four moves, far end first",
      caption: "The order is the method: combine the parallel pair (24 Ω), add the series tail (40 Ω), parallel that against R5 (13.3 Ω), then add R1 for the total (25.3 Ω). Always collapse the group furthest from the source first.",
      diagramId: "ch3-p-reduction-steps",
    },
    {
      id: "ch3-l06-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "A series-parallel network you can hear",
      caption: "This loudspeaker crossover kit — coils, capacitors and resistors — is a series-parallel network that sorts frequencies between woofer and tweeter. Its designer reduced and solved exactly the kind of nested network in this lesson, just with frequency-dependent parts.",
      photo: {
        src: "/photos/ch3-l06-crossover-kit.jpg",
        alt: "A series-parallel network you can hear",
        fileName: "Kit-componente focal.jpg",
        credit: "Matias.Reccius at Portuguese Wikipedia",
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Kit-componente_focal.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'R-2R Ladder in DACs: Precision Digital-to-Analog Converters use an R-2R series-parallel ladder. At every bit stage, the impedance looking rightward is exactly 2R, causing binary current division (I/2, I/4, I/8, I/16...) with laser-trimmed identical resistors.',
    'Multi-Tap Voltage Dividers in Multimeters: DMM input range attenuators use series-parallel precision resistor dividers to divide 1000V, 100V, 10V, and 1V ranges down to a standard 0.2V ADC input.'
  ],
  realWorldNonIdeal: [
    'Standard 5% carbon film resistor tolerances can accumulate during multi-stage reduction, causing real-world node voltages to drift by up to 5-10% unless 0.1% precision thin-film resistors are used.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Assemble circuit on a breadboard. Power OFF: measure total resistance from Node A to Ground (reads ~25.3 Ω).',
      'Apply 36.0V DC supply.',
      'Set DMM to DC Volts (V=). Connect Black lead to 0V Ground.',
      'Probe Node B: verify V_B = 18.95 V.',
      'Probe Node C: verify V_C = 7.58 V.',
      'Measure voltage across R1 directly (Red on Node A, Black on Node B): verify V1 = 17.05 V.',
      'Measure voltage across R2 (Red on Node B, Black on Node C): verify V_23 = 11.37 V.'
    ],
    expectedReading: 'Node B = 18.95V; Node C = 7.58V; V1 = 17.05V.',
    safetyPrecautions: ['Verify power ratings: R1 dissipates 24.2W and R5 dissipates 17.9W; high-power chassis-mount wirewound resistors must be used for this high-voltage example.']
  },
  commonMisconceptions: [
    {
      misconception: 'If two resistors are drawn next to each other on a schematic, they are in series.',
      scientificReality: 'Two resistors are in series ONLY if they share a common node with NO other connected branches. If a third wire branches off between them, they are not in series.'
    },
    {
      misconception: 'A Wheatstone bridge can be solved using simple series-parallel reduction even when unbalanced.',
      scientificReality: 'An unbalanced bridge contains a central cross-branch that connects to 4 nodes simultaneously, forming a non-series-parallel delta/wye network that requires Delta-Wye transforms or Nodal Analysis to solve.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Measured total resistance is much higher than calculated R_eq',
      probableCause: 'A series jumper wire or breadboard tie point is disconnected or high-resistance',
      diagnosticCheck: 'Measure resistance of individual sub-blocks (R_23, R_234) independently to isolate the disconnected branch.',
      remedy: 'Reseat breadboard jumper wires and replace oxidized component leads.'
    },
    {
      symptom: 'Node B voltage measures 0.0V when power is applied',
      probableCause: 'Dead short circuit to ground at Node B (solder bridge across R5)',
      diagnosticCheck: 'Check resistance between Node B and Ground with power off (reads 0.0 Ω instead of calculated 13.3 Ω).',
      remedy: 'Clear solder bridge or replace shorted capacitor/resistor at Node B.'
    }
  ],
  hardwareApplication: 'R-2R DAC ladder networks, multi-range DMM input attenuators, transistor biasing networks, and multi-rail power distribution grids.',
  practiceQuestions: [
    {
      id: 'q-ch3-6-1',
      question: 'In the network: a 10 Ω resistor is in series with a parallel pair of two 20 Ω resistors. What is the total equivalent resistance?',
      options: [
        '50 Ω',
        '20 Ω',
        '15 Ω',
        '30 Ω'
      ],
      correctOptionIndex: 1,
      explanation: 'The parallel pair of two 20 Ω resistors equals 20/2 = 10 Ω. Adding the series 10 Ω resistor gives R_eq = 10 + 10 = 20 Ω.',
      hint: 'First reduce the parallel pair (20 || 20), then add the series resistor.'
    },
    {
      id: 'q-ch3-6-2',
      question: 'A Wheatstone bridge has arm resistors R1 = 100 Ω, R2 = 250 Ω, and R3 = 200 Ω. What value of R4 will perfectly balance the bridge (V_bridge = 0)?',
      options: [
        '500 Ω',
        '100 Ω',
        '400 Ω',
        '125 Ω'
      ],
      correctOptionIndex: 0,
      explanation: 'For a balanced bridge: R1 · R4 = R2 · R3 => R4 = (R2 · R3) / R1 = (250 · 200) / 100 = 50,000 / 100 = 500 Ω.',
      hint: 'Use the balance equation R1·R4 = R2·R3.'
    }
  ],
  challengeProblem: {
    statement: 'A 4-stage resistive ladder network has series resistors of R = 10 kΩ and shunt resistors of 2R = 20 kΩ. The ladder is terminated so that the final node presents 2R || 2R = R — that is, a terminating 2R load sits in parallel with the final 2R shunt (the end condition the solution hint assumes). (a) Prove by step-by-step reduction that the input resistance R_in looking into the ladder is exactly R = 10 kΩ. (b) If a 10.0 V reference is applied to the input, calculate the voltage at each of the 4 successive ladder nodes.',
    solutionHint: 'Start at the rightmost termination: 2R || 2R = R (the final shunt in parallel with the terminating load). In series with R gives 2R. Repeating gives R_in = R. Each stage divides voltage by exactly 2.',
    numericalAnswer: '(a) R_in = 10.0 kΩ; (b) Node 1 = 5.00 V, Node 2 = 2.50 V, Node 3 = 1.25 V, Node 4 = 0.625 V (Binary weighted division).'
  },
  masteryCheck: {
    prompt: 'Outline the full 4-step reduction and back-substitution process for solving all voltages and currents in a complex series-parallel circuit. Explain why back-substitution is necessary.',
    rubricCriteria: [
      'Explains identifying innermost purely series or parallel pairs and collapsing outward to find single R_eq.',
      'States calculating total source current I_total = V_s / R_eq.',
      'Explains reversing the reduction tree step-by-step to calculate individual node potentials and branch currents.',
      'Highlights that back-substitution recovers the localized voltages and currents lost during equivalent collapsing.'
    ]
  },
  bookReferences: [
    {
      bookId: 'practical-electronics-inventors',
      bookTitle: 'Practical Electronics for Inventors',
      author: 'Paul Scherz & Simon Monk',
      chapter: 'Chapter 2: Theory of Electricity',
      pageNumber: 24,
      sectionTitle: '2.8 Combinations of Resistors (Series-Parallel Reduction)',
      quoteSnippet: 'To simplify a complex circuit, identify groups of resistors that are in series or parallel, calculate their equivalent resistance, replace them with a single resistor, and repeat until one resistor remains.'
    }
  ],
  punjabiSummary: 'ਸੀਰੀਜ਼-ਪੈਰਲਲ ਰਿਡਕਸ਼ਨ (Series-Parallel Reduction) ਗੁੰਝਲਦਾਰ ਸਰਕਟਾਂ ਨੂੰ ਹੱਲ ਕਰਨ ਦਾ ਕਦਮ-ਦਰ-ਕਦਮ ਤਰੀਕਾ ਹੈ:\n1. ਸਭ ਤੋਂ ਅੰਦਰੂਨੀ ਸੀਰੀਜ਼ ਜਾਂ ਪੈਰਲਲ ਜੋੜਿਆਂ ਨੂੰ ਪਛਾਣੋ।\n2. ਉਹਨਾਂ ਨੂੰ ਇੱਕ ਸਿੰਗਲ ਸਮਾਨ ਰਜਿਸਟਰ (Equivalent Resistor) ਵਿੱਚ ਬਦਲੋ ਅਤੇ ਨਵਾਂ ਸਰਕਟ ਬਣਾਓ।\n3. ਇਹ ਪ੍ਰਕਿਰਿਆ ਉਦੋਂ ਤੱਕ ਦੁਹਰਾਓ ਜਦੋਂ ਤੱਕ ਪੂਰੇ ਸਰਕਟ ਦਾ ਇੱਕੋ R_eq ਨਾ ਬਣ ਜਾਵੇ।\n4. ਬੈਕ-ਸਬਸਟੀਚਿਊਸ਼ਨ (Back-substitution): ਕੁੱਲ ਕਰੰਟ (I = V/R_eq) ਕੱਢ ਕੇ ਪਿੱਛੇ ਵੱਲ ਵਧੋ ਅਤੇ ਹਰੇਕ ਰਜਿਸਟਰ ਦੀ ਵੋਲਟੇਜ ਅਤੇ ਕਰੰਟ ਪਤਾ ਕਰੋ।'
};
