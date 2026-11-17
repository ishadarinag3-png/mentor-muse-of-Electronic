import { CurriculumLesson } from '../../types';

export const ch3_lesson22_delta_wye_transformations: CurriculumLesson = {
  id: 'ch3_l22_delta_wye_transformations',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 22: Delta-Wye (Δ-Y / Π-T) Transformations',
  shortDescription: 'Master 3-terminal Delta-Wye (Δ-Y / Π-T) network transformations: resolving non-series-parallel bridge circuits, algebraic transformation formulas, balanced load relations (R_Δ = 3·R_Y), and 3-phase power distribution applications.',
  estimatedMinutes: 30,
  learningObjectives: [
    'Identify 3-terminal Delta (Δ or Π) and Wye (Y or T) network configurations that cannot be simplified by standard series-parallel rules.',
    'Derive and apply the Delta-to-Wye (Δ → Y) transformation formulas: R_Y = (Product of Adjacent Δ Resistors) / (Sum of All Three Δ Resistors).',
    'Derive and apply the Wye-to-Delta (Y → Δ) transformation formulas: R_Δ = (Sum of Pairwise Products of Y Resistors) / (Opposite Y Resistor).',
    'Apply the balanced conversion shortcut: R_Δ = 3 · R_Y (or R_Y = R_Δ / 3) for identical three-phase loads.',
    'Simplify complex unbalanced bridge networks and lattice filters into standard series-parallel configurations using a single transformation.'
  ],
  prerequisites: ['ch3_l6_series_parallel_reduction', 'ch3_l11_solving_unknown_circuits'],
  whyItMatters: 'Certain circuits—such as unbalanced Wheatstone bridges, attenuator pads, lattice filters, and 3-phase AC motor windings—form closed loops and star nodes that are neither purely in series nor purely in parallel. The Delta-Wye transformation unblocks these topologies instantly.',
  intuitionAnalogy: 'Think of a 3-way highway interchange with three major cities (A, B, C): the Delta configuration is a triangular ring road directly connecting City A to B, B to C, and C to A. The Wye configuration is a central roundabout hub in the middle with three spoke highways radiating out to each city. Both highway layouts connect the three cities with identical travel times if the road lengths are calculated using Δ-Y transformation math.',
  microscopicPhysics: 'For any passive linear 3-terminal network, terminal electrical behavior is completely defined by three independent port resistances: R_AB, R_BC, and R_CA. Because both the Delta network (3 resistors forming a loop) and the Wye network (3 resistors meeting at a neutral star node) possess exactly three degrees of freedom, there is a unique, bijective algebraic mapping that ensures terminal potential differences and electron drift currents are 100% identical.',
  formalDefinition: 'The Delta-Wye (Δ-Y) Transformation (also known as the Pi-Tee / Π-T transformation) is an algebraic technique used to replace a 3-terminal triangular Delta network (R_a, R_b, R_c) with an equivalent 3-terminal star Wye network (R_1, R_2, R_3), or vice versa, such that terminal impedances between any pair of terminals remain identical.',
  coreTheory: 'Key governing principles of Delta-Wye Transformations:\n1. Delta to Wye (Δ → Y) Conversion:\n   - R_1 = \\frac{R_b R_c}{R_a + R_b + R_c} \\quad (\\text{At Node A: Product of adjacent branches } R_b, R_c \\text{ divided by sum})\n   - R_2 = \\frac{R_a R_c}{R_a + R_b + R_c} \\quad (\\text{At Node B: Product of adjacent branches } R_a, R_c \\text{ divided by sum})\n   - R_3 = \\frac{R_a R_b}{R_a + R_b + R_c} \\quad (\\text{At Node C: Product of adjacent branches } R_a, R_b \\text{ divided by sum})\n2. Wye to Delta (Y → Δ) Conversion:\n   - R_a = \\frac{R_1 R_2 + R_2 R_3 + R_3 R_1}{R_1} \\quad (\\text{Opposite to Node A})\n   - R_b = \\frac{R_1 R_2 + R_2 R_3 + R_3 R_1}{R_2} \\quad (\\text{Opposite to Node B})\n   - R_c = \\frac{R_1 R_2 + R_2 R_3 + R_3 R_1}{R_3} \\quad (\\text{Opposite to Node C})\n3. Balanced Network Shortcut:\n   - If all Delta resistors are equal (R_a = R_b = R_c = R_\\Delta), then: R_Y = \\frac{R_\\Delta}{3}.\n   - If all Wye resistors are equal (R_1 = R_2 = R_3 = R_Y), then: R_\\Delta = 3 \\cdot R_Y.\n4. Topological Equivalence:\n   - Delta (Δ) is geometrically identical to Pi (Π).\n   - Wye (Y) is geometrically identical to Tee (T).',
  mathematicalModel: [
    {
      id: 'eq-ch3-22-delta-to-wye',
      name: 'Delta to Wye (Δ → Y) Transformation Equations',
      latex: 'R_1 = \\frac{R_b R_c}{R_a + R_b + R_c}, \\quad R_2 = \\frac{R_a R_c}{R_a + R_b + R_c}, \\quad R_3 = \\frac{R_a R_b}{R_a + R_b + R_c}',
      plain: 'R1 = (Rb*Rc)/(Ra+Rb+Rc), R2 = (Ra*Rc)/(Ra+Rb+Rc), R3 = (Ra*Rb)/(Ra+Rb+Rc)',
      variables: [
        { symbol: 'R_1, R_2, R_3', meaning: 'Wye (Star) Leg Resistances', unit: 'Ohms (Ω)' },
        { symbol: 'R_a, R_b, R_c', meaning: 'Delta (Loop) Branch Resistances', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'Ra=10Ω, Rb=20Ω, Rc=30Ω (Sum=60Ω): R1 = (20*30)/60 = 10.0 Ω; R2 = (10*30)/60 = 5.0 Ω; R3 = (10*20)/60 = 3.33 Ω',
      result: 'R1=10.0Ω, R2=5.0Ω, R3=3.33Ω'
    },
    {
      id: 'eq-ch3-22-balanced-rule',
      name: 'Balanced Delta-Wye Relation',
      latex: 'R_\\Delta = 3 R_Y \\iff R_Y = \\frac{R_\\Delta}{3}',
      plain: 'R_Delta = 3 * R_Y',
      variables: [
        { symbol: 'R_Delta', meaning: 'Symmetric Delta Resistor Value', unit: 'Ohms (Ω)' },
        { symbol: 'R_Y', meaning: 'Symmetric Wye Resistor Value', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'R_Delta = 3 * 100 Ω = 300 Ω; R_Y = 300 Ω / 3 = 100 Ω',
      result: 'R_Δ = 300 Ω'
    }
  ],
  derivationSteps: [
    'Consider Delta network with terminals A, B, C and resistors R_c (between A-B), R_a (between B-C), R_b (between C-A).',
    'Calculate terminal resistance between A and B with terminal C left open: R_AB(Δ) = R_c || (R_a + R_b) = [ R_c · (R_a + R_b) ] / (R_a + R_b + R_c).',
    'Now consider Wye network with neutral node N and resistors R_1 (to A), R_2 (to B), R_3 (to C).',
    'Calculate terminal resistance between A and B with C open: R_AB(Y) = R_1 + R_2.',
    'Equate the two expressions: (1) R_1 + R_2 = [ R_c (R_a + R_b) ] / (R_a + R_b + R_c).',
    'By symmetry, write the equations for terminals B-C and C-A:\n(2) R_2 + R_3 = [ R_a (R_b + R_c) ] / (R_a + R_b + R_c)\n(3) R_3 + R_1 = [ R_b (R_c + R_a) ] / (R_a + R_b + R_c).',
    'Add equations (1) and (3), subtract equation (2), and divide by 2: 2·R_1 / 2 = R_1 = (R_b · R_c) / (R_a + R_b + R_c) (Q.E.D.).'
  ],
  assumptions: [
    'Passive, linear, bilateral resistive elements.',
    'Terminal connections A, B, C are identical and accessible.'
  ],
  workedExample: {
    problemStatement: 'Find the total equivalent resistance R_total seen by a 120.0 V DC power supply connected across input terminal A and ground terminal D in the unbalanced Wheatstone bridge network shown. The bridge consists of: R1 = 20.0 Ω (between A and B), R2 = 30.0 Ω (between A and C), a central bridge detector resistor R5 = 50.0 Ω (between B and C), R3 = 40.0 Ω (between B and D), and R4 = 10.0 Ω (between C and D). Then calculate the total current drawn from the 120.0 V source.',
    givenValues: {
      'Source Voltage (V_in)': '120.0 V',
      'Bridge Resistors': 'R1 = 20.0 Ω, R2 = 30.0 Ω, R5 = 50.0 Ω (Bridge)',
      'Lower Resistors': 'R3 = 40.0 Ω, R4 = 10.0 Ω'
    },
    stepByStepSolution: [
      'Step 1: Identify the Delta (Δ) network formed by the top three resistors: R1 (20Ω), R2 (30Ω), and R5 (50Ω) connecting nodes A, B, and C.\n- Notice: R1, R2, R5 are NOT in series or parallel due to the cross-bridge R5.\n- Delta resistors: R_AB = 20.0 Ω, R_AC = 30.0 Ω, R_BC = 50.0 Ω.\n- Sum of Delta resistors: R_sum = 20.0 + 30.0 + 50.0 = 100.0 Ω.',
      'Step 2: Transform the top Delta (nodes A, B, C) into an equivalent Wye (Y) with central node N:\n- R_A (to node A) = (R_AB · R_AC) / R_sum = (20.0 · 30.0) / 100.0 = 600.0 / 100.0 = 6.00 Ω.\n- R_B (to node B) = (R_AB · R_BC) / R_sum = (20.0 · 50.0) / 100.0 = 1000.0 / 100.0 = 10.00 Ω.\n- R_C (to node C) = (R_AC · R_BC) / R_sum = (30.0 · 50.0) / 100.0 = 1500.0 / 100.0 = 15.00 Ω.',
      'Step 3: Reconnect the lower branch resistors R3 (40Ω) and R4 (10Ω) to nodes B and C:\n- Branch B: R_branchB = R_B + R3 = 10.00 Ω + 40.00 Ω = 50.00 Ω (from node N to Ground D).\n- Branch C: R_branchC = R_C + R4 = 15.00 Ω + 10.00 Ω = 25.00 Ω (from node N to Ground D).',
      'Step 4: Combine the two parallel branches from node N to Ground D:\n- R_parallel = R_branchB || R_branchC = (50.0 · 25.0) / (50.0 + 25.0) = 1250.0 / 75.0 = 16.667 Ω.',
      'Step 5: Add the series top leg R_A to find total resistance R_total:\n- R_total = R_A + R_parallel = 6.00 Ω + 16.667 Ω = 22.667 Ω ≈ 22.67 Ω.',
      'Step 6: Calculate total source current:\n- I_total = V_in / R_total = 120.0 V / 22.667 Ω = 5.294 A ≈ 5.29 A.'
    ],
    finalAnswer: 'Equivalent Input Resistance R_total = 22.67 Ω; Total Source Current I_total = 5.29 A'
  },
  circuitDiagram: {
    title: 'Delta to Wye (Δ → Y) Transformation on Unbalanced Bridge',
    circuitId: 'ch3-delta-wye-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      ORIGINAL UNBALANCED BRIDGE (NON-SERIES-PARALLEL):
                     [ Node A: +120V ]
                         /        \\
              (R1) 20 Ω /          \\ 30 Ω (R2)
                       /            \\
              [ Node B ]----[ 50Ω ]----[ Node C ]  <--- Top Delta (A-B-C)
                 |          (R5)          |
                 | 40 Ω (R3)              | 10 Ω (R4)
                 |                        |
                 +----------+-------------+
                            |
                     [ Node D: Ground 0V ]
      
      TRANSFORMED TO WYE (SERIES-PARALLEL REDUCTION POSSIBLE!):
                     [ Node A: +120V ]
                            |
                          +---+
                          |   | R_A = 6.0 Ω
                          +---+
                            |
                        [ Node N ]
                         /     \\
             R_B: 10 Ω  /       \\  R_C: 15 Ω
                       /         \\
                  [ Node B ]   [ Node C ]
                      |            |
             R3: 40 Ω |            | 10 Ω (R4)
                      |            |
                  (50 Ω branch) (25 Ω branch)
                      \\            /
                       +----+-----+
                            |
                     [ Node D: Ground 0V ]
        R_total = 6.0 + (50 || 25) = 6.0 + 16.67 = 22.67 Ω !`,
    schematicNodes: [
      'Input Terminal A: +120.0 V Supply',
      'Bridge Left Node B: +67.06 V',
      'Bridge Right Node C: +44.12 V',
      'Neutral Star Node N: +88.24 V',
      'Ground Terminal D: 0.0 V Reference'
    ],
    diagramExplanation: {
      whatItRepresents: 'An unbalanced bridge circuit simplified by converting the top triangular Delta loop (A-B-C) into a star Wye network with central node N.',
      keyParts: ['Original 5-resistor Bridge', 'Delta Loop R1, R2, R5', 'Transformed Wye legs R_A, R_B, R_C', 'Lower Series Branches', 'Ground Node D'],
      signalRelationships: 'After conversion, the circuit becomes a straightforward series-parallel network: R_A in series with (Branch B || Branch C).',
      whatToNotice: 'Nodes B and C still exist at the boundary, ensuring lower resistors R3 and R4 connect seamlessly.',
      commonMistake: 'Forgetting which resistors are adjacent when computing the numerator for R_A, R_B, or R_C.'
    }
  },
  visuals: [
    {
      id: "ch3-l22-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "A delta you can touch: a slip-ring motor",
      caption: "The three windings inside motors like this one are connected in delta or in star (wye), and converting between the two arrangements is a working skill, not a textbook ornament. This lesson derives the conversion and verifies it terminal by terminal.",
      photo: {
        src: "/photos/ch3-l22-induction-motor.jpg",
        alt: "A delta you can touch: a slip-ring motor",
        fileName: "Slip ring induction motor.jpg",
        credit: "Oliver Wallscheid",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Slip_ring_induction_motor.jpg",
      },
    },
    {
      id: "ch3-l22-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Delta becomes Wye",
      caption: "The delta's arms — 20, 30 and 50 Ω, summing to 100 — become star arms of 6, 10 and 15 Ω, each one the product of the two delta arms at its corner divided by the sum. Between any two terminals, the two networks measure exactly the same.",
      primary: true,
      diagramId: "ch3-d-delta-wye",
    },
    {
      id: "ch3-l22-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The conversion recipe",
      caption: "Sum the three delta arms; then at each corner multiply the two arms that meet there and divide by the sum. A balanced delta — three equal arms — converts to a star of exactly one third each, the case that motor and power work meets every day.",
      diagramId: "ch3-p-delta-wye-steps",
    },
    {
      id: "ch3-l22-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Stars and deltas at grid scale: a substation transformer",
      caption: "The windings inside transformers like this one are connected in delta and wye combinations, chosen for their voltage ratios and harmonic behaviour. The conversion formulas of this lesson are how engineers move between those two worlds on paper.",
      photo: {
        src: "/photos/ch3-l22-power-transformer.jpg",
        alt: "Stars and deltas at grid scale: a substation transformer",
        fileName: "Substation Power Transformer 1.jpg",
        credit: "Yoshieslunchbox",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Substation_Power_Transformer_1.jpg",
      },
    },
  ],
  practicalInterpretation: [
    '3-Phase AC Motor Stator Windings: Industrial 3-phase induction motors are wired in either Delta (Δ) for high starting torque or Wye (Y) for reduced inrush current (Star-Delta starters).',
    'RF Attenuator Pads (Pi vs Tee Pads): RF engineers switch between Pi (Delta) and Tee (Wye) attenuator resistor configurations to match characteristic transmission line impedances (50 Ω or 75 Ω).'
  ],
  realWorldNonIdeal: [
    'In 3-phase transformers, Delta-Wye connections introduce an intrinsic 30-degree phase shift between primary and secondary voltage vectors that must be synchronized for parallel grid operation.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Build the unbalanced bridge circuit with resistors: 20Ω, 30Ω, 50Ω, 40Ω, 10Ω.',
      'Disconnect power supply and connect DMM in Ohms mode across terminals A and D: verify measured resistance is exactly 22.67 Ω (± tolerance).',
      'Now build the transformed Wye equivalent circuit (6.0Ω, 10.0Ω, 15.0Ω with 40Ω and 10Ω).',
      'Measure resistance across A and D: verify it also reads exactly 22.67 Ω.',
      'Apply 120.0 V DC across both circuits: verify total supply current is 5.29 A in both.'
    ],
    expectedReading: 'R_total = 22.67 Ω; I_total = 5.29 A in both original and transformed circuits.',
    safetyPrecautions: ['Resistors dissipate over 500W at 120V; use 100W+ power resistors or perform measurements at 12.0 V (where I = 0.529 A).']
  },
  commonMisconceptions: [
    {
      misconception: 'Delta-Wye transformation changes the voltages and currents in the rest of the external circuit.',
      scientificReality: 'External voltages and currents at terminals A, B, C are 100% identical and undisturbed by the transformation.'
    },
    {
      misconception: 'For balanced circuits, R_Y is 3 times larger than R_Δ.',
      scientificReality: 'The reverse is true! R_Δ = 3 · R_Y, meaning R_Y = R_Δ / 3 (The Wye resistance is 3 times smaller than the Delta resistance).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Calculated resistance after Delta-Wye transformation does not match SPICE simulation',
      probableCause: 'Swapped adjacent resistor labels or calculated Wye leg using opposite resistor instead of adjacent product',
      diagnosticCheck: 'Verify formula: R_A connects to Node A, so numerator must be the two Delta resistors meeting at Node A (R_AB · R_AC).',
      remedy: 'Recompute Wye values using correctly indexed adjacent products.'
    },
    {
      symptom: 'Bridge circuit analysis still impossible because lower half was also converted incorrectly',
      probableCause: 'Attempted to transform BOTH top and bottom Deltas simultaneously, creating duplicate floating nodes',
      diagnosticCheck: 'Transform ONLY ONE Delta (or one Wye) at a time to reduce the network to series-parallel.',
      remedy: 'Transform only the top Delta; leave the bottom resistors unchanged.'
    }
  ],
  hardwareApplication: 'Star-Delta 3-phase motor starters, RF Pi-pad/Tee-pad attenuators, unbalanced sensor bridge signal conditioning, and power grid substation transformers.',
  practiceQuestions: [
    {
      id: 'q-ch3-22-1',
      question: 'A balanced Delta network consists of three identical 90.0 Ω resistors. What is the value of each resistor in the equivalent Wye network?',
      options: [
        '270.0 Ω',
        '30.0 Ω',
        '90.0 Ω',
        '45.0 Ω'
      ],
      correctOptionIndex: 1,
      explanation: 'For a balanced network, R_Y = R_Δ / 3 = 90.0 Ω / 3 = 30.0 Ω.',
      hint: 'Divide the Delta resistor value by 3.'
    },
    {
      id: 'q-ch3-22-2',
      question: 'Which Delta-to-Wye rule correctly identifies the numerator for calculating Wye resistor R_1 at Node A?',
      options: [
        'Product of the two Delta resistors connected to Node A',
        'The Delta resistor opposite to Node A',
        'Sum of all three Delta resistors',
        'Product of all three Delta resistors'
      ],
      correctOptionIndex: 0,
      explanation: 'The Delta-to-Wye rule states that the numerator is the product of the two adjacent Delta resistors meeting at that terminal node.',
      hint: 'Think "product of adjacent branches over sum of all three".'
    }
  ],
  challengeProblem: {
    statement: 'A symmetrical cube network is constructed with twelve identical 1.00 Ω resistors along each edge. Calculate the total equivalent resistance R_in between two diagonally opposite corner nodes (Node 1 and Node 8) using Delta-Wye transformation symmetry.',
    solutionHint: 'By symmetry, Node 1 connects to three 1Ω resistors in Wye to nodes 2,3,4. Node 8 connects to three 1Ω resistors in Wye from nodes 5,6,7. Between the two sets are six 1Ω resistors in parallel. R_total = 1/3 + 1/6 + 1/3 = 5/6 Ω.',
    numericalAnswer: 'R_total = 5/6 Ω = 0.833 Ω.'
  },
  masteryCheck: {
    prompt: 'Derive the Delta-to-Wye transformation formulas. Explain how converting a Delta into a Wye enables series-parallel reduction in an unbalanced Wheatstone bridge.',
    rubricCriteria: [
      'Equates terminal resistances R_AB, R_BC, R_CA for both Delta and Wye configurations.',
      'Derives R_1 = (R_b·R_c) / (R_a + R_b + R_c).',
      'Demonstrates the balanced relation R_Δ = 3·R_Y.',
      'Explains that in a bridge circuit, converting the top 3-resistor delta creates a single series leg into two parallel branches, eliminating the cross-bridge impass.'
    ]
  },
  bookReferences: [
    {
      bookId: 'electric-circuits-nilsson',
      bookTitle: 'Electric Circuits',
      author: 'James W. Nilsson & Susan A. Riedel',
      chapter: 'Chapter 3: Simple Resistive Circuits',
      pageNumber: 82,
      sectionTitle: '3.7 Delta-to-Wye (Pi-to-Tee) Equivalent Circuits',
      quoteSnippet: 'The Delta-to-Wye transformation allows us to replace three resistors arranged in a delta configuration with three resistors arranged in a wye configuration, preserving the terminal voltages and currents.'
    }
  ],
  punjabiSummary: 'ਡੈਲਟਾ-ਵਾਈ (Δ-Y) ਟਰਾਂਸਫਾਰਮੇਸ਼ਨ:\n1. ਵਰਤੋਂ: ਜਦੋਂ ਬ੍ਰਿਜ ਸਰਕਟ ਵਿੱਚ ਰਜਿਸਟਰ ਨਾ ਤਾਂ ਸੀਰੀਜ਼ ਵਿੱਚ ਹੋਣ ਅਤੇ ਨਾ ਹੀ ਪੈਰਲਲ ਵਿੱਚ, ਤਾਂ ਡੈਲਟਾ ਨੂੰ ਵਾਈ (ਜਾਂ ਵਾਈ ਨੂੰ ਡੈਲਟਾ) ਵਿੱਚ ਬਦਲ ਕੇ ਸਰਕਟ ਆਸਾਨੀ ਨਾਲ ਹੱਲ ਹੋ ਜਾਂਦਾ ਹੈ।\n2. ਡੈਲਟਾ ਤੋਂ ਵਾਈ (Δ → Y) ਫਾਰਮੂਲਾ:\n   - R_Y = (ਨਾਲ ਲੱਗਦੇ ਦੋ ਡੈਲਟਾ ਰਜਿਸਟਰਾਂ ਦਾ ਗੁਣਨਫਲ) / (ਸਾਰੇ ਤਿੰਨ ਰਜਿਸਟਰਾਂ ਦਾ ਜੋੜ)।\n3. ਬਰਾਬਰ ਰਜਿਸਟਰਾਂ ਦਾ ਨਿਯਮ (Balanced Rule):\n   - R_Δ = 3 · R_Y\n   - R_Y = R_Δ / 3 (ਵਾਈ ਦਾ ਵਿਰੋਧ ਡੈਲਟਾ ਨਾਲੋਂ 3 ਗੁਣਾ ਛੋਟਾ ਹੁੰਦਾ ਹੈ)।\n4. ਉਦਯੋਗਿਕ ਮਹੱਤਤਾ: 3-ਫੇਜ਼ ਮੋਟਰਾਂ ਦੇ ਸਟਾਰ-ਡੈਲਟਾ (Star-Delta) ਸਟਾਰਟਰਾਂ ਵਿੱਚ ਇਹ ਰੋਜ਼ਾਨਾ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ।'
};
