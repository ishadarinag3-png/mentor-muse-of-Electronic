import { CurriculumLesson } from '../../types';

export const ch3_lesson19_thevenin_theorem: CurriculumLesson = {
  id: 'ch3_l19_thevenin_theorem',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 19: Thévenin’s Theorem',
  shortDescription: 'Master Léon Thévenin’s foundational theorem: replacing any arbitrary linear two-terminal active circuit with an open-circuit voltage source (V_th) in series with an equivalent resistance (R_th), test-source analysis, and rapid load sweep calculations.',
  estimatedMinutes: 35,
  learningObjectives: [
    'State Thévenin’s Theorem formally: any linear two-terminal network of sources and resistors can be replaced by an equivalent voltage source V_th in series with resistance R_th.',
    'Calculate the Thévenin open-circuit voltage V_th across designated terminals A-B.',
    'Calculate the Thévenin equivalent resistance R_th using source deactivation (for independent sources) and the Test-Source Method V_test / I_test (for circuits with dependent sources).',
    'Calculate R_th using the open-circuit / short-circuit ratio: R_th = V_oc / I_sc.',
    'Evaluate arbitrary load resistors R_L in seconds using the single-loop Thévenin equation I_L = V_th / (R_th + R_L).'
  ],
  prerequisites: ['ch3_l7_voltage_divider', 'ch3_l11_solving_unknown_circuits', 'ch3_l13_open_circuits', 'ch3_l14_short_circuits', 'ch3_l18_superposition_theorem'],
  whyItMatters: 'Thévenin’s Theorem is arguably the single most important network theorem in electrical engineering. It compresses arbitrarily complex microprocessors, sensor front-ends, and national power grids into two simple parameters (V_th and R_th), allowing instantaneous calculation of output voltages under any load.',
  intuitionAnalogy: 'Think of a complex multi-stage water filtration and pumping station that spans several city blocks. To a homeowner connecting a garden hose to the municipal spigot, all that vast municipal complexity collapses to just two numbers: the static water pressure with the tap closed (V_th) and the internal pipe friction that limits maximum flow (R_th). Thévenin’s theorem is the spigot model of any linear electrical network.',
  microscopicPhysics: 'Because Maxwell’s equations and Ohm’s Law are linear, the potential difference V_t between any two terminal boundary planes is a strictly linear algebraic function of the exit current I_t: V_t(I_t) = V_{oc} - I_t · R_{int}. Graphically, the terminal characteristic is a straight line in the V-I plane with vertical intercept V_{oc} and negative slope -R_{th}. Any two-terminal black box producing this exact straight line is physically indistinguishable to external charge carriers.',
  formalDefinition: 'Thévenin’s Theorem states that any linear active electrical network accessible through two specified terminals (A and B) can be completely replaced by an equivalent circuit consisting of an ideal independent voltage source V_th in series with an equivalent resistance R_th, where V_th is the open-circuit potential difference across A-B and R_th is the input resistance seen from A-B with all independent sources deactivated.',
  coreTheory: 'Key governing principles of Thévenin’s Theorem:\n1. The Thévenin Equivalent Pair:\n   - V_{\\text{th}} = V_{\\text{oc}}: The open-circuit voltage measured across terminals A-B with load disconnected (I_L = 0).\n   - R_{\\text{th}} = R_{\\text{in}}: The input resistance seen looking back into terminals A-B with all independent sources turned off (V_sources shorted, I_sources opened).\n2. The 3 Methods to Find R_th:\n   - Method 1 (Direct Lookback): Deactivate all independent sources and calculate R_eq using series-parallel reduction (ONLY valid if NO dependent sources exist!).\n   - Method 2 (Test Source Method): Deactivate all independent sources, apply an external test voltage source V_test (e.g. 1.0 V) across terminals A-B, calculate the resulting current I_test entering terminal A, and compute R_th = V_test / I_test (MANDATORY for circuits containing dependent sources!).\n   - Method 3 (Open-Circuit / Short-Circuit Ratio): Calculate V_oc, then calculate the short-circuit current I_sc when terminals A-B are shorted directly together. Then R_th = V_oc / I_sc.\n3. Rapid Load Current & Voltage Evaluation: For any attached load R_L:\n   - I_L = \\frac{V_{\\text{th}}}{R_{\\text{th}} + R_L}\n   - V_L = V_{\\text{th}} \\cdot \\left[ \\frac{R_L}{R_{\\text{th}} + R_L} \\right]\n   - P_L = I_L^2 \\cdot R_L',
  mathematicalModel: [
    {
      id: 'eq-ch3-19-thevenin-load-current',
      name: 'Thévenin Load Current and Voltage',
      latex: 'I_L = \\frac{V_{\\text{th}}}{R_{\\text{th}} + R_L}, \\quad V_L = V_{\\text{th}} \\left( \\frac{R_L}{R_{\\text{th}} + R_L} \\right)',
      plain: 'I_L = V_th / (R_th + R_L), V_L = V_th * (R_L / (R_th + R_L))',
      variables: [
        { symbol: 'V_th', meaning: 'Thévenin Open-Circuit Voltage', unit: 'Volts (V)' },
        { symbol: 'R_th', meaning: 'Thévenin Equivalent Output Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_L', meaning: 'Connected Load Resistor', unit: 'Ohms (Ω)' },
        { symbol: 'I_L', meaning: 'Load Operating Current', unit: 'Amperes (A)' }
      ],
      workedSubstitution: 'I_L = 12.0 V / (4.0 Ω + 8.0 Ω) = 12.0 V / 12.0 Ω = 1.00 A; V_L = 1.00 A * 8.0 Ω = 8.00 V',
      result: 'I_L = 1.00 A, V_L = 8.00 V'
    },
    {
      id: 'eq-ch3-19-thevenin-rth-ratio',
      name: 'Thévenin Resistance from Voc and Isc',
      latex: 'R_{\\text{th}} = \\frac{V_{\\text{oc}}}{I_{\\text{sc}}} = \\frac{V_{\\text{th}}}{I_N}',
      plain: 'R_th = V_oc / I_sc',
      variables: [
        { symbol: 'V_oc', meaning: 'Open-Circuit Terminal Voltage', unit: 'Volts (V)' },
        { symbol: 'I_sc', meaning: 'Short-Circuit Terminal Current', unit: 'Amperes (A)' }
      ],
      workedSubstitution: 'R_th = 24.0 V / 4.0 A = 6.0 Ω',
      result: '6.00 Ohms'
    }
  ],
  derivationSteps: [
    'Let an arbitrary linear two-terminal active network be connected to an adjustable external current source I_t at terminals A-B.',
    'By the Superposition Theorem, the terminal voltage V_t is the sum of two independent components:\n1) The voltage when all internal independent sources are active and external current is zero (I_t = 0): V_t^(1) = V_oc.\n2) The voltage produced by external current I_t when all internal independent sources are deactivated (set to 0): V_t^(2) = -I_t · R_in.',
    'Summing these two superposition components gives the universal terminal V-I characteristic: V_t = V_oc - I_t · R_in.',
    'Now construct an equivalent circuit consisting of an ideal voltage source of value V_th = V_oc in series with a resistor R_th = R_in.',
    'Applying KVL to this series equivalent circuit yields: V_t = V_th - I_t · R_th.',
    'Because both equations are identical for all values of I_t, the series pair (V_th, R_th) is 100% electrically equivalent to the complex original network (Q.E.D.).'
  ],
  assumptions: [
    'Network consists entirely of linear resistors, independent sources, and linear dependent sources.',
    'Terminals A and B remain strictly fixed throughout the analysis.'
  ],
  workedExample: {
    problemStatement: 'Find the Thévenin equivalent circuit (V_th and R_th) with respect to terminals A and B for the bridge-like active network shown. The circuit contains: a 36.0 V DC voltage source in series with R1 = 12.0 Ω, connected to a node that splits into R2 = 6.0 Ω (connected to Ground) and R3 = 4.0 Ω (leading to Terminal A). A 2.0 A independent current source (pointing upward) is connected in parallel with a 10.0 Ω resistor R4 directly across terminals A and B (with Terminal B at Ground). After finding V_th and R_th, calculate the load current I_L and load power P_L for three different load resistors connected across A-B: (1) R_L = 2.0 Ω, (2) R_L = 6.0 Ω, and (3) R_L = 18.0 Ω.',
    givenValues: {
      'Source V1': '36.0 V',
      'Resistor R1': '12.0 Ω',
      'Resistor R2': '6.0 Ω',
      'Resistor R3': '4.0 Ω',
      'Current Source I_s': '2.0 A (Upward into Node A)',
      'Resistor R4': '10.0 Ω (Across A-B)'
    },
    stepByStepSolution: [
      'Step 1: Simplify the left-side voltage divider (36V, 12Ω, 6Ω) into a Thévenin equivalent at the R1-R2 junction:\n- Open-circuit voltage at R1-R2 node: V_j = 36.0 V · [6.0 / (12.0 + 6.0)] = 36.0 · (1/3) = 12.0 V.\n- Lookback resistance at junction: R_j = 12.0 || 6.0 = (12 · 6)/(12 + 6) = 72 / 18 = 4.0 Ω.',
      'Step 2: Combine R_j in series with R3 = 4.0 Ω: Total series branch resistance feeding Node A = R_branch = 4.0 Ω + 4.0 Ω = 8.0 Ω in series with 12.0 V source.',
      'Step 3: Calculate Thévenin Voltage V_th (Open-Circuit Voltage at Node A with A-B open):\n- At Node A, we have: 12.0V source with 8.0Ω branch, 2.0A current source entering Node A, and R4 = 10.0Ω connected to Ground.\n- Write KCL at Node A: (V_th - 12.0) / 8.0 + V_th / 10.0 - 2.0 = 0.\n- Multiply by 40 to clear denominators: 5·(V_th - 12.0) + 4·V_th - 80 = 0 => 5·V_th - 60 + 4·V_th - 80 = 0 => 9·V_th = 140 => V_th = 140 / 9 = 15.556 V ≈ 15.56 V.',
      'Step 4: Calculate Thévenin Resistance R_th — the resistance seen looking back into terminals A-B with all independent sources turned off. Turning a source off means replacing it by its internal resistance: an ideal voltage source becomes a short circuit (a plain wire, 0 Ω), and an ideal current source becomes an open circuit (a break in the wire, ∞ Ω):\n- Short the 36 V voltage source: R1 = 12.0 Ω now runs straight to ground, in parallel with R2 = 6.0 Ω — the same lookback resistance as Step 1, R_j = 12.0 || 6.0 = 4.0 Ω. From Terminal A you reach that combination through R3 = 4.0 Ω in series, so the left side seen from A is 4.0 + 4.0 = 8.0 Ω.\n- Open the 2.0 A current source: it is removed completely, leaving only R4 = 10.0 Ω connected across A-B.\n- Looking back into terminals A-B, the 8.0 Ω left side is in parallel with R4 = 10.0 Ω:\n- R_th = 8.0 || 10.0 = (8.0 · 10.0) / (8.0 + 10.0) = 80.0 / 18.0 = 4.444 Ω ≈ 4.44 Ω.',
      'Step 5: Rapid Load Calculations using Thévenin Model (V_th = 15.56 V, R_th = 4.44 Ω):\n- Load 1 (R_L = 2.0 Ω): I_L = 15.56 V / (4.44 Ω + 2.0 Ω) = 15.56 / 6.44 = 2.416 A; P_L = (2.416)² · 2.0 = 11.67 W.\n- Load 2 (R_L = 6.0 Ω): I_L = 15.56 V / (4.44 Ω + 6.0 Ω) = 15.56 / 10.44 = 1.490 A; P_L = (1.490)² · 6.0 = 13.32 W.\n- Load 3 (R_L = 18.0 Ω): I_L = 15.56 V / (4.44 Ω + 18.0 Ω) = 15.56 / 22.44 = 0.693 A; P_L = (0.693)² · 18.0 = 8.65 W.'
    ],
    finalAnswer: 'Thévenin Equivalent: V_th = 15.56 V, R_th = 4.44 Ω; For R_L = 2Ω: I_L = 2.42 A, P_L = 11.67 W; For R_L = 6Ω: I_L = 1.49 A, P_L = 13.32 W; For R_L = 18Ω: I_L = 0.69 A, P_L = 8.65 W'
  },
  circuitDiagram: {
    title: 'Thévenin Equivalent Circuit Reduction Diagram',
    circuitId: 'ch3-thevenin-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      ORIGINAL COMPLEX ACTIVE NETWORK:
      [ +36V ]----[ R1: 12 Ω ]----+----[ R3: 4 Ω ]----[ TERMINAL A: Node A ]
                                  |                           |              |
                                +---+                       +---+          +---+
                           (R2) |   | 6 Ω              (I_s)| ^ | 2.0 A(R4)|   | 10 Ω
                                +---+                       +---+          +---+
                                  |                           |              |
      [ Ground 0V ]---------------+---------------------------+----[ TERMINAL B ]
      
      REDUCED THÉVENIN EQUIVALENT CIRCUIT:
                         [ R_th = 4.44 Ω ]
                         +----[ \\/\\/\\/ ]----+----[ TERMINAL A ]
                         |                 |
                       +---+               |
                (V_th) | + |               +---> [ Connect ANY Load R_L ]
               15.56V  |   |                     I_L = 15.56 / (4.44 + R_L)
                       | - |                     V_L = 15.56 · [R_L / (4.44 + R_L)]
                       +---+               |
                         |                 |
      [ Ground 0V ]------+-----------------+----[ TERMINAL B ]`,
    schematicNodes: [
      'Original Supply Rail: +36.0 V',
      'Intermediate Junction: +12.0 V',
      'Terminal A (Output Pin): Open-circuit potential V_th = 15.56 V',
      'Terminal B (Return Reference): 0.0 V Reference Ground'
    ],
    diagramExplanation: {
      whatItRepresents: 'A multi-source, multi-resistor network transformed into a compact 2-component Thévenin equivalent circuit (15.56V in series with 4.44Ω).',
      keyParts: ['Original 6-Component Active Network', 'Thévenin Voltage Source V_th (15.56V)', 'Thévenin Resistance R_th (4.44Ω)', 'Load Terminals A and B'],
      signalRelationships: 'To any external load attached to terminals A-B, both circuits produce 100% identical terminal voltage, current, and power.',
      whatToNotice: 'Calculating responses for 100 different load resistors requires solving the complex circuit only once to find V_th and R_th.',
      commonMistake: 'Leaving independent power sources active when calculating lookback resistance R_th (voltage sources must be shorted, current sources opened).'
    }
  },
  visuals: [
    {
      id: "ch3-l19-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "A network behind terminals: a street connection cabinet",
      caption: "Everything inside this cabinet — cables, breakers, junctions — presents itself to the house as two terminals with a voltage and an impedance. Thévenin's theorem is the mathematics of exactly that viewpoint, and this lesson derives it.",
      photo: {
        src: "/photos/ch3-l19-connection-cabinet.jpg",
        alt: "A network behind terminals: a street connection cabinet",
        fileName: "Eldre utvendig koblingsskap for strøminntak.jpg",
        credit: "Fredrik Lindseth",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Eldre_utvendig_koblingsskap_for_str%C3%B8minntak.jpg",
      },
    },
    {
      id: "ch3-l19-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The network becomes one source and one resistor",
      caption: "The lesson's network — 36 V, three resistors and a 2 A source — is indistinguishable at terminals A–B from a single 15.56 V source in series with 4.44 Ω. Any load connected between A and B receives identical treatment from both circuits.",
      primary: true,
      diagramId: "ch3-d-thevenin-equivalent",
    },
    {
      id: "ch3-l19-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The Thévenin recipe",
      caption: "Four steps, always in order: remove the load, find the open-circuit voltage V_th, find R_th with the independent sources turned off (voltage sources shorted, current sources opened), then reconnect the load to the simple equivalent circuit.",
      diagramId: "ch3-p-thevenin-recipe",
    },
    {
      id: "ch3-l19-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Terminals in miniature: speaker grip terminals",
      caption: "These grip terminals are a two-terminal port like A–B: the amplifier behind them has a Thévenin equivalent, the loudspeaker is the load, and the cable joins the two. Seeing networks from their terminals is how engineers actually connect systems together.",
      photo: {
        src: "/photos/ch3-l19-speaker-terminal.jpg",
        alt: "Terminals in miniature: speaker grip terminals",
        fileName: "Speaker grip connector terminal 1.jpg",
        credit: "User:Matthieu149",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Speaker_grip_connector_terminal_1.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Operational Amplifier Output Modeling: An op-amp’s open-loop output behavior is modeled as a dependent Thévenin voltage source (A_OL · (V+ - V-)) in series with an output resistance R_out (typically 50 to 100 Ω).',
    'High-Speed Digital Bus Thévenin Termination: High-speed DDR memory bus traces use a Thévenin split-resistor termination (pull-up to VDD and pull-down to GND) to synthesize an exact 50 Ω transmission line termination impedance at VDD/2.'
  ],
  realWorldNonIdeal: [
    'Real Thévenin parameters drift over temperature: as internal semiconductors warm up, V_th shifts by a few millivolts and internal metal resistors increase with positive TCR.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Assemble the original complex circuit on a breadboard with terminals A and B left open.',
      'Step 1: Measure Open-Circuit Voltage V_oc with DMM in DC Volts across A-B: record V_th = 15.56 V.',
      'Step 2: Connect DMM in DC Amperes mode directly across A-B to measure Short-Circuit Current I_sc: record I_sc = 3.50 A.',
      'Step 3: Calculate experimental R_th = V_oc / I_sc = 15.56 V / 3.50 A = 4.44 Ω.',
      'Step 4: Connect R_L = 6.0 Ω across A-B. Measure load voltage: verify V_L = 15.56 · [6.0 / (4.44 + 6.0)] = 8.94 V.',
      'Step 5: Measure load current: verify I_L = 1.49 A.'
    ],
    expectedReading: 'V_oc = 15.56 V; I_sc = 3.50 A; R_th = 4.44 Ω; V_L(6Ω) = 8.94 V; I_L(6Ω) = 1.49 A.',
    safetyPrecautions: ['Measuring short-circuit current I_sc must only be done on low-power circuits where fault current will not blow the DMM fuse or overheat components.']
  },
  commonMisconceptions: [
    {
      misconception: 'Thévenin’s Theorem only works for simple single-loop circuits.',
      scientificReality: 'Thévenin’s Theorem is universally proven for ANY linear electrical network with thousands of nodes, multiple AC/DC sources, and dependent controlled sources.'
    },
    {
      misconception: 'The Test-Source method (V_test / I_test) is only used when regular series-parallel reduction fails.',
      scientificReality: 'Whenever a circuit contains dependent (controlled) sources, the simple lookback method CANNOT be used; the Test-Source method or Voc/Isc ratio is strictly required.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Thévenin equivalent yields negative resistance value (R_th < 0)',
      probableCause: 'Active dependent source in the network provides positive feedback / active energy gain',
      diagnosticCheck: 'Verify that the circuit contains an active amplifier or negative impedance converter (NIC); negative R_th is physically real for active regenerative systems.',
      remedy: 'Ensure circuit stability by ensuring external load resistance satisfies R_L > |R_th|.'
    },
    {
      symptom: 'Experimental Voc/Isc measurement blows the multimeter current fuse',
      probableCause: 'Low internal source resistance resulted in an I_sc exceeding the DMM 10A current range',
      diagnosticCheck: 'Use the two-load voltage measurement method instead of direct short-circuiting: measure V_L1 with load R1 and V_L2 with load R2, then solve for V_th and R_th algebraically.',
      remedy: 'Replace blown DMM fuse and use the dual-load non-destructive method.'
    }
  ],
  hardwareApplication: 'ADC analog front-end impedance matching, transmission line Thévenin bus termination, sensor equivalent modeling, and audio output stage design.',
  practiceQuestions: [
    {
      id: 'q-ch3-19-1',
      question: 'A complex linear circuit has an open-circuit voltage of V_oc = 20.0 V and a short-circuit current of I_sc = 2.5 A across terminals A-B. What are its Thévenin parameters?',
      options: [
        'V_th = 20.0 V, R_th = 50.0 Ω',
        'V_th = 20.0 V, R_th = 8.0 Ω',
        'V_th = 8.0 V, R_th = 2.5 Ω',
        'V_th = 2.5 V, R_th = 20.0 Ω'
      ],
      correctOptionIndex: 1,
      explanation: 'V_th = V_oc = 20.0 V, and R_th = V_oc / I_sc = 20.0 V / 2.5 A = 8.0 Ω.',
      hint: 'V_th is V_oc; R_th is V_oc / I_sc.'
    },
    {
      id: 'q-ch3-19-2',
      question: 'Why can’t you find R_th by simply deactivating independent sources and using series-parallel reduction on a circuit with dependent (controlled) sources?',
      options: [
        'Because dependent sources cannot be turned off; their value depends on circuit variables excited by the test signal',
        'Because dependent sources have infinite resistance',
        'Because dependent sources violate Ohm’s Law',
        'Because dependent sources only work in AC circuits'
      ],
      correctOptionIndex: 0,
      explanation: 'Dependent sources generate voltages or currents proportional to internal branch variables; deactivating them destroys the controlling feedback loop. You must apply an external test source (V_test/I_test) to excite the dependent source.',
      hint: 'Think about who controls a dependent source.'
    }
  ],
  challengeProblem: {
    statement: 'A circuit containing a dependent source has terminals A and B. It consists of a 10.0 V independent voltage source in series with a 5.0 Ω resistor, connected to Node 1. A voltage-controlled current source (VCCS) delivering current I_dep = 0.4 · V_x (pointing downward to Ground) is connected across terminals A-B, where V_x is the voltage across the 5.0 Ω resistor (V_x = 10 - V_1). A 20.0 Ω resistor connects Node 1 to Terminal A. (a) Calculate the open-circuit voltage V_th. (b) Connect an external 1.0 V test voltage source (V_test) with independent sources zeroed to find I_test. (c) Calculate R_th.',
    solutionHint: 'For (a), write KCL at Node A: (V_th - 10)/25 + 0.4·[(10 - V_th)·(5/25)] = 0. For (b), zero 10V source, apply 1V at A, find I_test.',
    numericalAnswer: '(a) V_th = 10.0 V; (b) I_test = 0.12 A at V_test = 1.0 V; (c) R_th = 1.0 V / 0.12 A = 8.33 Ω.'
  },
  masteryCheck: {
    prompt: 'State Thévenin’s Theorem. Outline the 3 distinct methods for determining R_th and explain when the Test-Source method is strictly mandatory.',
    rubricCriteria: [
      'States that any two-terminal linear network can be replaced by V_th in series with R_th.',
      'Defines V_th = V_oc (open-circuit voltage).',
      'Details: Method 1 (Direct lookback with sources deactivated), Method 2 (Test source V_test/I_test), Method 3 (Ratio V_oc / I_sc).',
      'Explains that the Test-Source method is mandatory whenever the network contains dependent (controlled) sources.'
    ]
  },
  bookReferences: [
    {
      bookId: 'fundamentals-electric-circuits',
      bookTitle: 'Fundamentals of Electric Circuits',
      author: 'Charles K. Alexander & Matthew N. O. Sadiku',
      chapter: 'Chapter 4: Circuit Theorems',
      pageNumber: 139,
      sectionTitle: '4.5 Thevenin’s Theorem',
      quoteSnippet: 'Thevenin’s theorem states that a linear two-terminal circuit can be replaced by an equivalent circuit consisting of a voltage source V_Th in series with a resistor R_Th.'
    }
  ],
  punjabiSummary: 'ਥੈਵਨਿਨ ਦੀ ਥਿਊਰਮ (Thévenin’s Theorem):\n1. ਨਿਯਮ: ਕਿਸੇ ਵੀ ਗੁੰਝਲਦਾਰ ਲੀਨੀਅਰ ਸਰਕਟ ਨੂੰ ਦੋ ਟਰਮੀਨਲਾਂ (A ਅਤੇ B) ਦੇ ਵਿਚਕਾਰ ਇੱਕ ਸਿੰਗਲ ਵੋਲਟੇਜ ਸੋਰਸ (V_th) ਅਤੇ ਇੱਕ ਸੀਰੀਜ਼ ਰਜਿਸਟਰ (R_th) ਵਿੱਚ ਬਦਲਿਆ ਜਾ ਸਕਦਾ ਹੈ।\n2. V_th ਲੱਭਣਾ: ਟਰਮੀਨਲਾਂ ਨੂੰ ਖਾਲੀ (Open) ਛੱਡ ਕੇ ਮਾਪੀ ਗਈ ਵੋਲਟੇਜ V_oc = V_th ਹੁੰਦੀ ਹੈ।\n3. R_th ਲੱਭਣ ਦੇ ਤਰੀਕੇ:\n   - ਸਾਰੇ ਸੋਰਸ ਬੰਦ ਕਰਕੇ (ਵੋਲਟੇਜ ਸ਼ਾਰਟ, ਕਰੰਟ ਓਪਨ) ਅੰਦਰੂਨੀ ਵਿਰੋਧ ਕੱਢਣਾ।\n   - ਸ਼ਾਰਟ ਸਰਕਟ ਕਰੰਟ ਕੱਢ ਕੇ: R_th = V_oc / I_sc।\n   - ਟੈਸਟ ਸੋਰਸ ਮੈਥਡ: ਬਾਹਰੋਂ 1V ਲਗਾ ਕੇ ਕਰੰਟ ਮਾਪਣਾ (R_th = V_test / I_test)।\n4. ਫਾਇਦਾ: ਕੋਈ ਵੀ ਲੋਡ (RL) ਲਗਾਉਣ ’ਤੇ ਕਰੰਟ ਸਿਰਫ਼ ਇੱਕ ਸੈਕਿੰਡ ਵਿੱਚ ਨਿਕਲ ਆਉਂਦਾ ਹੈ: I_L = V_th / (R_th + RL)।'
};
