import { CurriculumLesson } from '../../types';

export const ch3_lesson20_norton_theorem: CurriculumLesson = {
  id: 'ch3_l20_norton_theorem',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 20: Norton’s Theorem',
  shortDescription: 'Master Edward Norton’s dual equivalent theorem: replacing any arbitrary linear two-terminal active circuit with a short-circuit current source (I_N) in parallel with an equivalent resistance (R_N), dual relationship to Thévenin, and parallel load analysis.',
  estimatedMinutes: 30,
  learningObjectives: [
    'State Norton’s Theorem formally: any linear two-terminal network of sources and resistors can be replaced by an equivalent current source I_N in parallel with resistance R_N.',
    'Calculate the Norton short-circuit current I_N flowing between terminals A-B when directly shorted.',
    'Demonstrate the exact mathematical duality and source transformation bridge between Thévenin and Norton equivalents: R_N = R_th and I_N = V_th / R_th.',
    'Calculate load current I_L and load voltage V_L using parallel current division: I_L = I_N · [R_N / (R_N + R_L)].',
    'Select between Thévenin and Norton representations to optimize analytical efficiency based on circuit topology.'
  ],
  prerequisites: ['ch3_l8_current_division', 'ch3_l17_source_transformations', 'ch3_l19_thevenin_theorem'],
  whyItMatters: 'Norton’s Theorem is the electromagnetic dual of Thévenin’s Theorem. While Thévenin models voltage-centric circuits (op-amp outputs, batteries), Norton provides the natural analytical framework for current-centric circuits (bipolar transistor collectors, MOSFET saturation models, and RF power combiners).',
  intuitionAnalogy: 'Think of a high-pressure industrial fluid distribution pipe with a calibrated bypass valve: the pump pushes a fixed total flow rate of hydraulic fluid (I_N), which splits between an internal internal recirculation channel (R_N) and the external hydraulic motor tool (R_L). Norton’s theorem is the current-flow perspective of any linear electrical network.',
  microscopicPhysics: 'In electrodynamics, duality relates electric scalar potentials (voltage) to magnetic vector potentials and current flux. The macroscopic V-I line V_t = V_{oc} - I_t · R_{th} can be rearranged by dividing both sides by R_{th}: V_t / R_{th} = V_{oc}/R_{th} - I_t => I_t = I_{sc} - V_t · G_N, where I_{sc} = V_{oc}/R_{th} and G_N = 1/R_th. This proves that current-source and voltage-source boundary descriptions are identical physical manifestations of the same linear charge transport equations.',
  formalDefinition: 'Norton’s Theorem states that any linear active electrical network accessible through two specified terminals (A and B) can be completely replaced by an equivalent circuit consisting of an ideal independent current source I_N in parallel with an equivalent resistance R_N, where I_N is the short-circuit current through A-B and R_N is the input resistance seen from A-B with all independent sources deactivated.',
  coreTheory: 'Key governing principles of Norton’s Theorem:\n1. The Norton Equivalent Pair:\n   - I_N = I_{\\text{sc}}: The short-circuit current flowing from terminal A to terminal B when a zero-resistance short is placed across the terminals.\n   - R_N = R_{\\text{th}}: The lookback resistance seen looking into terminals A-B with all independent sources turned off.\n2. The Thévenin-Norton Duality Bridge:\n   - I_N = \\frac{V_{\\text{th}}}{R_{\\text{th}}}\n   - V_{\\text{th}} = I_N \\cdot R_N\n   - R_N \\equiv R_{\\text{th}}\n3. Rapid Load Evaluation via Current Division:\n   - Load Current: I_L = I_N \\cdot \\left[ \\frac{R_N}{R_N + R_L} \\right]\n   - Load Voltage: V_L = I_L \\cdot R_L = I_N \\cdot (R_N \\parallel R_L) = I_N \\cdot \\left[ \\frac{R_N R_L}{R_N + R_L} \\right]\n   - Load Power: P_L = I_L^2 \\cdot R_L = V_L^2 / R_L\n4. Engineering Selection Rule: Use Thévenin when the load is in series with other components or when analyzing voltage dividers; use Norton when the load is in parallel with other branches or when analyzing current-mode circuits.',
  mathematicalModel: [
    {
      id: 'eq-ch3-20-norton-load-current',
      name: 'Norton Load Current via Current Division',
      latex: 'I_L = I_N \\cdot \\left( \\frac{R_N}{R_N + R_L} \\right), \\quad V_L = I_N \\cdot (R_N \\parallel R_L)',
      plain: 'I_L = I_N * (R_N / (R_N + R_L)), V_L = I_N * (R_N || R_L)',
      variables: [
        { symbol: 'I_N', meaning: 'Norton Short-Circuit Current', unit: 'Amperes (A)' },
        { symbol: 'R_N', meaning: 'Norton Equivalent Output Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_L', meaning: 'Connected Load Resistor', unit: 'Ohms (Ω)' },
        { symbol: 'I_L', meaning: 'Load Operating Current', unit: 'Amperes (A)' }
      ],
      workedSubstitution: 'I_L = 3.50 A * [ 4.444 Ω / (4.444 Ω + 6.0 Ω) ] = 3.50 A * (4.444 / 10.444) = 1.490 A',
      result: 'I_L = 1.49 A'
    },
    {
      id: 'eq-ch3-20-thevenin-norton-bridge',
      name: 'Thévenin to Norton Transformation Relationship',
      latex: 'I_N = \\frac{V_{\\text{th}}}{R_{\\text{th}}}, \\quad R_N = R_{\\text{th}}, \\quad V_{\\text{th}} = I_N \\cdot R_N',
      plain: 'I_N = V_th / R_th, R_N = R_th, V_th = I_N * R_N',
      variables: [
        { symbol: 'I_N', meaning: 'Norton Current', unit: 'Amperes (A)' },
        { symbol: 'V_th', meaning: 'Thévenin Voltage', unit: 'Volts (V)' }
      ],
      workedSubstitution: 'I_N = 15.556 V / 4.444 Ω = 3.500 A; R_N = 4.444 Ω',
      result: '3.50 A || 4.44 Ω'
    }
  ],
  derivationSteps: [
    'Start from the proven Thévenin equivalent circuit: an ideal voltage source V_th in series with resistance R_th connected to terminals A-B.',
    'Apply source transformation to this series pair:\n1) Convert series voltage source V_th into a parallel current source: I_N = V_th / R_th.\n2) Place resistance R_N = R_th in parallel with the current source.',
    'Connect an ideal zero-resistance ammeter (short circuit) across terminals A-B.',
    'Because the short circuit across A-B has zero resistance (0 Ω), all current from I_N bypasses R_N and flows through the short: I_sc = I_N.',
    'Therefore, the Norton current I_N is precisely the short-circuit current of the original network: I_N = I_sc.',
    'This proves that the parallel pair (I_N, R_N) is 100% equivalent to the Thévenin pair (V_th, R_th) and the original network (Q.E.D.).'
  ],
  assumptions: [
    'Linear resistive circuit elements with constant parameters.',
    'Non-zero internal resistance (R_th = R_N > 0).'
  ],
  workedExample: {
    problemStatement: 'Determine the Norton equivalent circuit (I_N and R_N) with respect to terminals A and B for the multi-source network shown. The circuit consists of a 40.0 V DC voltage source in series with R1 = 8.0 Ω, connected to Node 1. A 5.0 A independent current source (pointing upward) is connected in parallel with R2 = 12.0 Ω between Node 1 and Ground. Terminal A is connected to Node 1 through a series resistor R3 = 6.0 Ω, and Terminal B is connected to Ground. After finding I_N and R_N, calculate the load current I_L and load voltage V_L when a load resistor of R_L = 10.0 Ω is connected across A-B.',
    givenValues: {
      'Source V1': '40.0 V',
      'Resistor R1': '8.0 Ω',
      'Current Source I_s': '5.0 A (Upward into Node 1)',
      'Resistor R2': '12.0 Ω',
      'Series Resistor R3': '6.0 Ω',
      'Load Resistor (R_L)': '10.0 Ω'
    },
    stepByStepSolution: [
      'Step 1: Calculate Norton Short-Circuit Current I_N (Short terminals A and B together with a zero-ohm wire):\n- With A shorted to Ground (Node B), the 6.0 Ω resistor R3 is connected directly between Node 1 and Ground.\n- Write KCL at Node 1 with A-B shorted: (V_1 - 40.0)/8.0 + V_1/12.0 + V_1/6.0 - 5.0 = 0.\n- Group terms: V_1 · (1/8 + 1/12 + 1/6) = 40/8 + 5.0 => V_1 · (3/24 + 2/24 + 4/24) = 5.0 + 5.0 => V_1 · (9/24) = 10.0 => V_1 = 10.0 · (24/9) = 240 / 9 = 26.667 V.\n- The short-circuit current I_N is the current flowing from Node 1 through R3 to ground: I_N = I_sc = V_1 / R3 = 26.667 V / 6.0 Ω = 4.444 A.',
      'Step 2: Calculate Norton Resistance R_N (Deactivate all independent sources):\n- Short 40V voltage source (R1 = 8Ω is in parallel with R2 = 12Ω).\n- Open 5A current source (removed completely).\n- Resistance at Node 1 to Ground: R_node1 = 8.0 || 12.0 = (8 · 12)/(8 + 12) = 96 / 20 = 4.80 Ω.\n- Looking into terminals A-B, R_N is R3 in series with R_node1: R_N = R3 + R_node1 = 6.0 Ω + 4.80 Ω = 10.80 Ω.',
      'Step 3: Verify with Thévenin Open-Circuit Voltage V_oc:\n- With A-B open, no current flows through R3 (I_R3 = 0). V_oc = V_node1.\n- KCL at Node 1 with A-B open: (V_oc - 40)/8 + V_oc/12 - 5 = 0 => V_oc · (1/8 + 1/12) = 10 => V_oc · (5/24) = 10 => V_oc = 48.0 V.\n- Check Norton current: I_N = V_oc / R_N = 48.0 V / 10.80 Ω = 4.444 A (Exact match!).',
      'Step 4: Calculate Load Parameters for R_L = 10.0 Ω using Norton Current Divider:\n- Load Current: I_L = I_N · [ R_N / (R_N + R_L) ] = 4.444 A · [ 10.80 / (10.80 + 10.00) ] = 4.444 · (10.80 / 20.80) = 2.308 A.\n- Load Voltage: V_L = I_L · R_L = 2.308 A · 10.0 Ω = 23.08 V.\n- Load Power: P_L = I_L² · R_L = (2.308 A)² · 10.0 Ω = 53.25 Watts.'
    ],
    finalAnswer: 'Norton Equivalent: I_N = 4.444 A, R_N = 10.80 Ω; For R_L = 10.0 Ω: I_L = 2.308 A, V_L = 23.08 V, P_L = 53.25 W'
  },
  circuitDiagram: {
    title: 'Norton Equivalent Circuit and Current Division Diagram',
    circuitId: 'ch3-norton-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      ORIGINAL MULTI-SOURCE ACTIVE NETWORK:
      [ +40V ]----[ R1: 8 Ω ]----+----[ R3: 6 Ω ]----[ TERMINAL A ]
                                 |                          |
                               +---+                      +---+
                          (R2) |   | 12 Ω            (I_s)| ^ | 5.0 A
                               +---+                      +---+
                                 |                          |
      [ Ground 0V ]--------------+--------------------------+----[ TERMINAL B ]
      
      REDUCED NORTON EQUIVALENT CIRCUIT:
                 +-------------------+--------------------+----[ TERMINAL A ]
                 |                   |                    |
               +---+               +---+                  |
          (I_N)| ^ | 4.444 A  (R_N)|   | 10.80 Ω          +---> [ Connect Load R_L = 10 Ω ]
               +---+               |   |                        I_L = 4.444 · [10.8/(10.8+R_L)]
                 |                 +---+                        V_L = I_L · R_L = 23.08 V
                 |                   |                    |
      -----------+-------------------+--------------------+----[ TERMINAL B ]`,
    schematicNodes: [
      'Original Node 1: Unloaded potential +48.0 V, shorted potential +26.67 V',
      'Terminal A (Output Pin): Norton current source output',
      'Terminal B (Return Reference): 0.0 V Reference Ground'
    ],
    diagramExplanation: {
      whatItRepresents: 'A multi-source circuit reduced to its Norton equivalent: an ideal 4.444 A current source in parallel with a 10.80 Ω resistor.',
      keyParts: ['Original 5-Component Network', 'Norton Current Source I_N (4.444 A)', 'Norton Resistor R_N (10.80 Ω)', 'Load Terminals A-B'],
      signalRelationships: 'The 4.444 A Norton current splits between internal R_N (carrying 2.136 A) and external R_L (carrying 2.308 A).',
      whatToNotice: 'The Norton resistance R_N (10.80 Ω) is mathematically identical to the Thévenin resistance R_th.',
      commonMistake: 'Calculating I_N by dividing open-circuit voltage by load resistance instead of internal Thévenin resistance.'
    }
  },
  visuals: [
    {
      id: "ch3-l20-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "A current source in a box: an LED driver",
      caption: "This little driver is bought precisely because it behaves as a current source: it holds its output current steady while the voltage adjusts itself to the load. Norton's theorem says every network has such a current-source portrait, and this lesson draws it.",
      photo: {
        src: "/photos/ch3-l20-led-driver.jpg",
        alt: "A current source in a box: an LED driver",
        fileName: "10W LED driver.JPG",
        credit: "Dmitry G",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:10W_LED_driver.JPG",
      },
    },
    {
      id: "ch3-l20-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The Norton equivalent at work",
      caption: "The lesson's network — 40 V, three resistors and a 5 A source — becomes a 4.44 A source in parallel with 10.8 Ω. Current division then hands the 10 Ω load 2.31 A: the same answer Thévenin's form gives, reached by the current road instead of the voltage road.",
      primary: true,
      diagramId: "ch3-d-norton-equivalent",
    },
    {
      id: "ch3-l20-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The Norton recipe",
      caption: "Remove the load, short the terminals on paper, and the current through that short is I_N; R_N is the same looking-back resistance as R_th, found with the sources off. Choose Norton when the load sits in parallel and current division is the natural tool.",
      diagramId: "ch3-p-norton-recipe",
    },
    {
      id: "ch3-l20-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Parallel loads sharing current: an LED strip installation",
      caption: "The strip behind this television is many LED sections in parallel, dividing the driver's current between them — current division in the wild. Norton's form, a current source in parallel with its resistance, is the native language of circuits like this one.",
      photo: {
        src: "/photos/ch3-l20-led-strip.jpg",
        alt: "Parallel loads sharing current: an LED strip installation",
        fileName: "LED strip light on the backside of a TV.jpg",
        credit: "Stilfehler",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:LED_strip_light_on_the_backside_of_a_TV.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'BJT and MOSFET Transistor Output Stages: In analog IC design, transistor collectors and drains behave as high-impedance Norton current sources (I_out = g_m · v_in, R_N = r_o ≈ 50 kΩ to 1 MΩ).',
    'Photodiode Equivalent Circuits: In optical communications, a photodiode under reverse bias is modeled as a light-dependent Norton current source (I_photo = R · P_opt) in parallel with junction resistance and capacitance.'
  ],
  realWorldNonIdeal: [
    'Physical current sources (such as transistor current mirrors) have limited compliance voltage; if load resistance is too high, the Norton model saturates when terminal voltage hits the supply rail.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Assemble original circuit on breadboard.',
      'Connect DMM in DC Current mode directly across terminals A and B: measure short-circuit current (reads I_N = 4.44 A).',
      'Remove short, switch DMM to DC Volts: measure open-circuit voltage (reads V_oc = 48.0 V).',
      'Calculate R_N = V_oc / I_N = 48.0 V / 4.44 A = 10.80 Ω.',
      'Connect R_L = 10.0 Ω across A-B.',
      'Measure load voltage with DMM in DC Volts: verify V_L = 23.08 V.',
      'Insert DMM in series with R_L: verify I_L = 2.31 A.'
    ],
    expectedReading: 'I_N = 4.44 A; R_N = 10.80 Ω; V_L(10Ω) = 23.08 V; I_L(10Ω) = 2.31 A.',
    safetyPrecautions: ['Ensure the 10Ω load resistor has adequate power rating (P = 53 Watts; use a 100W aluminum heat-sinked power resistor).']
  },
  commonMisconceptions: [
    {
      misconception: 'Norton resistance R_N is different from Thévenin resistance R_th.',
      scientificReality: 'Norton resistance and Thévenin resistance are IDENTICAL (R_N ≡ R_th); both represent the exact same lookback resistance seen into terminals A-B.'
    },
    {
      misconception: 'Norton’s Theorem cannot be used if the circuit contains voltage sources.',
      scientificReality: 'Norton’s Theorem applies to ANY linear circuit with any combination of voltage sources, current sources, and dependent sources.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Calculated Norton current I_N is negative',
      probableCause: 'Reference current was defined flowing from B to A instead of A to B during the short-circuit analysis',
      diagnosticCheck: 'Verify that I_sc is defined flowing OUT of Terminal A and INTO Terminal B.',
      remedy: 'Reverse the Norton current arrow in the schematic.'
    },
    {
      symptom: 'Load current calculation does not match when switching between Thévenin and Norton models',
      probableCause: 'Applied the voltage divider formula to the Norton model instead of the current divider formula',
      diagnosticCheck: 'Remember that Norton uses parallel current division: I_L = I_N · [R_N / (R_N + R_L)].',
      remedy: 'Use the correct parallel current divider equation.'
    }
  ],
  hardwareApplication: 'Transistor transconductance amplifiers, optical photodiode receivers, RF power combiners, and current-mode DACs.',
  practiceQuestions: [
    {
      id: 'q-ch3-20-1',
      question: 'A circuit has a Thévenin equivalent of V_th = 30.0 V and R_th = 6.0 Ω. What is its Norton equivalent circuit?',
      options: [
        'I_N = 5.0 A in parallel with R_N = 6.0 Ω',
        'I_N = 180.0 A in parallel with R_N = 6.0 Ω',
        'I_N = 5.0 A in series with R_N = 6.0 Ω',
        'I_N = 30.0 A in parallel with R_N = 0.167 Ω'
      ],
      correctOptionIndex: 0,
      explanation: 'I_N = V_th / R_th = 30.0 V / 6.0 Ω = 5.0 A, and R_N = R_th = 6.0 Ω in parallel.',
      hint: 'I_N = V_th / R_th and R_N = R_th.'
    },
    {
      id: 'q-ch3-20-2',
      question: 'A Norton equivalent of I_N = 10.0 A and R_N = 20.0 Ω is connected to a load resistor R_L = 20.0 Ω. What is the load current I_L?',
      options: [
        '10.0 A',
        '5.0 A',
        '2.5 A',
        '20.0 A'
      ],
      correctOptionIndex: 1,
      explanation: 'Because R_N = R_L, the 10.0 A current splits equally between internal R_N and external R_L: I_L = 10.0 A · [20 / (20 + 20)] = 5.0 A.',
      hint: 'Equal parallel resistors split current equally in half.'
    }
  ],
  challengeProblem: {
    statement: 'A complex current-mode circuit has terminals A and B. When a 0 Ω short is connected across A-B, a current of 6.0 A flows from A to B. When a 12.0 Ω load is connected across A-B, the load voltage measures 24.0 V. (a) Determine the Norton resistance R_N. (b) Determine the Thévenin open-circuit voltage V_th. (c) What load resistance R_L will draw exactly 3.0 A of current?',
    solutionHint: 'For (a), with R_L = 12Ω, V_L = 24V => I_L = 2.0 A. Using I_L = I_N · [R_N / (R_N + 12)] => 2.0 = 6.0 · [R_N / (R_N + 12)] => 2·R_N + 24 = 6·R_N => 4·R_N = 24 => R_N = 6.0 Ω.',
    numericalAnswer: '(a) R_N = 6.00 Ω; (b) V_th = I_N · R_N = 6.0 · 6.0 = 36.0 V; (c) For I_L = 3.0 A (half of I_N), R_L = R_N = 6.00 Ω.'
  },
  masteryCheck: {
    prompt: 'State Norton’s Theorem. Explain the duality relationship between Thévenin and Norton models, and describe how to solve for load current using both methods.',
    rubricCriteria: [
      'States that any linear two-terminal active network can be replaced by I_N in parallel with R_N.',
      'Defines I_N = I_sc (short-circuit current) and R_N = R_th.',
      'Explains the transformation bridge: I_N = V_th / R_th and V_th = I_N · R_N.',
      'Shows Thévenin load calculation: I_L = V_th / (R_th + R_L) and Norton load calculation: I_L = I_N · [R_N / (R_N + R_L)].'
    ]
  },
  bookReferences: [
    {
      bookId: 'fundamentals-electric-circuits',
      bookTitle: 'Fundamentals of Electric Circuits',
      author: 'Charles K. Alexander & Matthew N. O. Sadiku',
      chapter: 'Chapter 4: Circuit Theorems',
      pageNumber: 145,
      sectionTitle: '4.6 Norton’s Theorem',
      quoteSnippet: 'Norton’s theorem states that a linear two-terminal circuit can be replaced by an equivalent circuit consisting of a current source I_N in parallel with a resistor R_N.'
    }
  ],
  punjabiSummary: 'ਨੌਰਟਨ ਦੀ ਥਿਊਰਮ (Norton’s Theorem):\n1. ਨਿਯਮ: ਕਿਸੇ ਵੀ ਲੀਨੀਅਰ ਸਰਕਟ ਨੂੰ ਦੋ ਟਰਮੀਨਲਾਂ ਵਿਚਕਾਰ ਇੱਕ ਸਿੰਗਲ ਕਰੰਟ ਸੋਰਸ (I_N) ਅਤੇ ਇੱਕ ਪੈਰਲਲ ਰਜਿਸਟਰ (R_N) ਵਿੱਚ ਬਦਲਿਆ ਜਾ ਸਕਦਾ ਹੈ।\n2. I_N ਲੱਭਣਾ: ਟਰਮੀਨਲਾਂ ਨੂੰ ਆਪਸ ਵਿੱਚ ਸ਼ਾਰਟ ਕਰਕੇ ਮਾਪਿਆ ਗਿਆ ਸ਼ਾਰਟ ਸਰਕਟ ਕਰੰਟ I_sc = I_N ਹੁੰਦਾ ਹੈ।\n3. ਥੈਵਨਿਨ ਨਾਲ ਸਬੰਧ (Duality):\n   - R_N = R_th (ਦੋਵਾਂ ਦਾ ਵਿਰੋਧ ਬਿਲਕੁਲ ਬਰਾਬਰ ਹੁੰਦਾ ਹੈ)\n   - I_N = V_th / R_th\n   - V_th = I_N · R_N\n4. ਫਾਇਦਾ: ਪੈਰਲਲ ਕਰੰਟ ਡਿਵੀਜ਼ਨ ਨਾਲ ਲੋਡ ਕਰੰਟ ਨਿਕਲਦਾ ਹੈ: I_L = I_N · [R_N / (R_N + RL)]।'
};
