import { CurriculumLesson } from '../../types';

export const ch3_lesson11_solving_unknown_circuits: CurriculumLesson = {
  id: 'ch3_l11_solving_unknown_circuits',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 11: Solving Unknown Circuits with KCL and KVL',
  shortDescription: 'Master the systematic methodology for solving multi-source, multi-loop electrical networks: selecting between Nodal Analysis and Mesh Analysis, matrix formulation, linear equation solvers, and step-by-step solution verification.',
  estimatedMinutes: 35,
  learningObjectives: [
    'Execute the complete 6-step systematic algorithm for solving any arbitrary lumped linear circuit.',
    'Formulate criteria for choosing between the Node Voltage Method (KCL) and the Mesh Current Method (KVL).',
    'Construct matrix formulations [G][V] = [I] and [R][I] = [V] directly by circuit inspection.',
    'Solve simultaneous linear equations using Gaussian elimination, Cramer’s Rule, and matrix inversion.',
    'Perform complete post-solution verification checks across all independent nodes, meshes, and power balances.'
  ],
  prerequisites: ['ch3_l9_kirchhoff_current_law', 'ch3_l10_kirchhoff_voltage_law'],
  whyItMatters: 'Complex multi-source circuits cannot be simplified by basic series-parallel reduction alone. Mastering systematic KCL/KVL matrix formulation is the universal engineering skillset that unlocks analysis of operational amplifiers, transistor bias networks, and complex power distribution grids.',
  intuitionAnalogy: 'Think of solving a system of GPS navigation equations: you have multiple satellites (sources) and multiple receivers at unknown coordinates (nodes). By applying fundamental geometric constraints at every checkpoint, you set up a system of simultaneous equations that pins down the exact location of every coordinate with zero guesswork.',
  microscopicPhysics: 'A linear electrical network is a physical realization of a system of coupled linear algebraic equations. The macroscopic potential differences and current distributions settle within picoseconds to the unique mathematical solution that simultaneously satisfies energy conservation (KVL), charge conservation (KCL), and constitutive element relations (Ohm’s Law: V = IR).',
  formalDefinition: 'Circuit network analysis is the systematic mathematical formulation and solution of a linearly independent system of simultaneous equations constructed from Kirchhoff’s Current Law, Kirchhoff’s Voltage Law, and component constitutive relationships to determine all unknown voltages and currents in a network.',
  coreTheory: 'The Engineering Decision Matrix (Nodal vs Mesh):\n1. Use Node Voltage Analysis when:\n   - The circuit contains more meshes than nodes (N_e - 1 < M).\n   - The circuit contains current sources connected to ground.\n   - The circuit is non-planar (3-dimensional crossed topology).\n2. Use Mesh Current Analysis when:\n   - The circuit contains fewer meshes than nodes (M < N_e - 1).\n   - The circuit is strictly planar and contains voltage sources in series with resistors.\n   - You specifically need branch currents rather than node voltages.\n3. Inspection Rule for Node Conductance Matrix [G]:\n   - Diagonal term G_jj = Sum of all conductances connected directly to Node j.\n   - Off-diagonal term G_jk = G_kj = -(Sum of conductances connected directly between Node j and Node k).\n   - Current vector entry I_j = Sum of all independent current sources entering Node j (positive if entering, negative if leaving).',
  mathematicalModel: [
    {
      id: 'eq-ch3-11-matrix-nodal',
      name: 'Matrix Form of Nodal Equations',
      latex: '\\begin{bmatrix} G_{11} & G_{12} & \\dots & G_{1n} \\\\ G_{21} & G_{22} & \\dots & G_{2n} \\\\ \\vdots & \\vdots & \\ddots & \\vdots \\\\ G_{n1} & G_{n2} & \\dots & G_{nn} \\end{bmatrix} \\begin{bmatrix} V_1 \\\\ V_2 \\\\ \\vdots \\\\ V_n \\end{bmatrix} = \\begin{bmatrix} I_{s1} \\\\ I_{s2} \\\\ \\vdots \\\\ I_{sn} \\end{bmatrix}',
      plain: '[G][V] = [I_s]',
      variables: [
        { symbol: '[G]', meaning: 'Conductance Matrix (Symmetric, Diagonal-Dominant)', unit: 'Siemens (S)' },
        { symbol: '[V]', meaning: 'Vector of Unknown Node Voltages', unit: 'Volts (V)' },
        { symbol: '[I_s]', meaning: 'Vector of Net Injected Source Currents', unit: 'Amperes (A)' }
      ],
      workedSubstitution: '[ (1/2 + 1/4), -1/4 ; -1/4, (1/4 + 1/2) ] · [V1; V2] = [3; 2] => [0.75, -0.25; -0.25, 0.75]·[V1; V2] = [3; 2]',
      result: 'V1 = 5.50 V, V2 = 4.50 V'
    },
    {
      id: 'eq-ch3-11-cramer-rule',
      name: 'Cramer’s Rule for 2×2 Linear System',
      latex: 'V_1 = \\frac{\\det(G_1)}{\\det(G)} = \\frac{I_{s1} G_{22} - I_{s2} G_{12}}{G_{11} G_{22} - G_{12} G_{21}}',
      plain: 'V1 = det(G1) / det(G)',
      variables: [
        { symbol: 'det(G)', meaning: 'Determinant of Conductance Matrix', unit: 'Siemens² (S²)' }
      ],
      workedSubstitution: 'det(G) = (0.75)(0.75) - (-0.25)(-0.25) = 0.5625 - 0.0625 = 0.500 S²; V1 = (3·0.75 - 2·(-0.25))/0.5 = (2.25+0.5)/0.5 = 5.50 V',
      result: 'V1 = 5.50 V'
    }
  ],
  derivationSteps: [
    'Step 1: Identify all essential nodes N_e and select one node as Reference Ground (0V).',
    'Step 2: Assign unknown node voltage variables (V1, V2, ..., V_{n-1}) relative to Ground.',
    'Step 3: At each non-reference node, express all outgoing branch currents using Ohm’s Law: I_{jk} = (V_j - V_k) / R_{jk}.',
    'Step 4: Sum the currents to zero by KCL: ∑_{k} (V_j - V_k) / R_{jk} = I_{source\\ entering}.',
    'Step 5: Group coefficients for V1, V2, ..., V_{n-1} to form the matrix equation [G][V] = [I].',
    'Step 6: Invert matrix [G] or apply Cramer’s Rule to solve for all node potentials [V] = [G]⁻¹[I].'
  ],
  assumptions: [
    'Linear resistive circuit elements with constant resistance values.',
    'Unique, non-singular solution (det[G] ≠ 0).'
  ],
  workedExample: {
    problemStatement: 'Analyze the dual-source circuit shown in the diagram: A 24.0 V voltage source (V1) is in series with R1 = 4.0 Ω connected to Node 1. Node 1 is connected to Node 2 via R2 = 2.0 Ω. Node 2 is connected to an 18.0 V source (V2) in series with R3 = 6.0 Ω. A shunt resistor R4 = 8.0 Ω connects Node 1 to Ground, and R5 = 4.0 Ω connects Node 2 to Ground. (a) Formulate the nodal equations for Node 1 and Node 2. (b) Solve for node voltages V1 and V2. (c) Calculate the current in each of the 5 branches. (d) Verify KCL at both nodes.',
    givenValues: {
      'Source V1': '24.0 V (Left)',
      'Source V2': '18.0 V (Right)',
      'R1': '4.0 Ω',
      'R2': '2.0 Ω',
      'R3': '6.0 Ω',
      'R4': '8.0 Ω',
      'R5': '4.0 Ω'
    },
    stepByStepSolution: [
      'Step 1: Identify nodes: Reference Ground (0V) at bottom rail. Node 1 has potential V_1; Node 2 has potential V_2.',
      'Step 2: Write KCL at Node 1 (Sum of currents leaving Node 1 = 0): (V_1 - 24.0)/4.0 + V_1/8.0 + (V_1 - V_2)/2.0 = 0. Group terms: V_1·(1/4 + 1/8 + 1/2) - V_2·(1/2) = 24/4 => V_1·(0.875) - V_2·(0.500) = 6.0 (Equation 1). Multiply by 8 to clear fractions: 7·V_1 - 4·V_2 = 48.',
      'Step 3: Write KCL at Node 2 (Sum of currents leaving Node 2 = 0): (V_2 - V_1)/2.0 + V_2/4.0 + (V_2 - 18.0)/6.0 = 0. Group terms: -V_1·(1/2) + V_2·(1/2 + 1/4 + 1/6) = 18/6 => -V_1·(0.500) + V_2·(0.9167) = 3.0 (Equation 2). Multiply by 12 to clear fractions: -6·V_1 + 11·V_2 = 36.',
      'Step 4: Solve the 2×2 linear system:\nFrom Eq 1: V_1 = (48 + 4·V_2) / 7.\nSubstitute into Eq 2: -6·[(48 + 4·V_2) / 7] + 11·V_2 = 36 => -288 - 24·V_2 + 77·V_2 = 252 => 53·V_2 = 540 => V_2 = 540 / 53 = 10.1887 V ≈ 10.19 V.',
      'Step 5: Solve for V_1: V_1 = (48 + 4·(10.1887)) / 7 = (48 + 40.7547) / 7 = 88.7547 / 7 = 12.6792 V ≈ 12.68 V.',
      'Step 6: Calculate all 5 branch currents:\n- Current from V1 through R1: I_R1 = (24.0 - 12.68 V) / 4.0 Ω = 2.830 A.\n- Current down through R4: I_R4 = 12.68 V / 8.0 Ω = 1.585 A.\n- Current from Node 1 to Node 2 through R2: I_R2 = (12.68 - 10.19 V) / 2.0 Ω = 1.245 A.\n- Current down through R5: I_R5 = 10.19 V / 4.0 Ω = 2.547 A.\n- Current from V2 through R3 into Node 2: I_R3 = (18.0 - 10.19 V) / 6.0 Ω = 1.302 A.',
      'Step 7: Verify KCL:\n- At Node 1: Inflow = I_R1 = 2.830 A; Outflow = I_R4 + I_R2 = 1.585 + 1.245 = 2.830 A (KCL at Node 1 verified!).\n- At Node 2: Inflow = I_R2 + I_R3 = 1.245 + 1.302 = 2.547 A; Outflow = I_R5 = 2.547 A (KCL at Node 2 verified!).'
    ],
    finalAnswer: 'Node Voltages: V1 = 12.68 V, V2 = 10.19 V; Branch Currents: I_R1 = 2.83 A, I_R2 = 1.25 A, I_R3 = 1.30 A, I_R4 = 1.59 A, I_R5 = 2.55 A'
  },
  circuitDiagram: {
    title: 'Multi-Source Two-Node Network for Systematic Nodal Analysis',
    circuitId: 'ch3-nodal-multisource-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      [ +24V ]-----[ R1: 4 Ω ]-----[ NODE 1: 12.68V ]-----[ R2: 2 Ω ]-----[ NODE 2: 10.19V ]-----[ R3: 6 Ω ]-----[ +18V ]
                                          |                                      |
                                        +---+                                  +---+
                                        |   |                                  |   |
                                   (R4) |   | 8 Ω                         (R5) |   | 4 Ω
                                        |   |                                  |   |
                                        +---+                                  +---+
                                          |                                      |
      [ Ground 0V ]-----------------------+--------------------------------------+-----------------------`,
    schematicNodes: [
      'Node 1 (Essential Junction): Potential V1 = 12.68 V',
      'Node 2 (Essential Junction): Potential V2 = 10.19 V',
      'Left Supply Rail: +24.0 V',
      'Right Supply Rail: +18.0 V',
      'Bottom Rail: 0.0 V Reference Ground'
    ],
    diagramExplanation: {
      whatItRepresents: 'A dual-source 2-node resistive network analyzed using systematic Nodal Analysis (KCL).',
      keyParts: ['24V Voltage Source V1', '18V Voltage Source V2', 'Inter-node Coupling Resistor R2 (2Ω)', 'Shunt Resistors R4 and R5', 'Essential Nodes 1 and 2'],
      signalRelationships: 'Because V1 (12.68V) > V2 (10.19V), current flows through R2 from left to right at 1.245 A.',
      whatToNotice: 'Both independent voltage sources feed current into the central network, which is then drained to Ground via R4 and R5.',
      commonMistake: 'Subtracting voltages in the wrong direction when calculating branch currents (e.g. calculating (10.19 - 18.0)/6 as a positive entering current).'
    }
  },
  visuals: [
    {
      id: "ch3-l11-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Circuits as equations: the tutor's board",
      caption: "Solving an unknown circuit means translating the drawing into simultaneous equations — one per essential node, one per loop. This lesson is the systematic routine that performs that translation without guesswork.",
      photo: {
        src: "/photos/ch3-l11-whiteboard.jpg",
        alt: "Circuits as equations: the tutor's board",
        fileName: "Physics Tutor.jpg",
        credit: "Preply.com Images",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Physics_Tutor.jpg",
      },
    },
    {
      id: "ch3-l11-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Two unknowns run the whole network",
      caption: "This network looks busy, but it has only two essential node voltages. KCL at Node 1 and Node 2 gives two equations; solving them yields 12.68 V and 10.19 V, after which every branch current is a single Ohm's-law division.",
      primary: true,
      diagramId: "ch3-d-two-node-network",
    },
    {
      id: "ch3-l11-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The systematic method",
      caption: "Label, write KCL, write KVL, solve together, then verify with the power balance. The routine scales from this two-node exercise to boards with thousands of nodes — circuit simulators are this same method, automated.",
      diagramId: "ch3-p-systematic-method",
    },
    {
      id: "ch3-l11-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Analysis at the bench",
      caption: "This technician is doing physically what nodal analysis does on paper: probing node voltages on a live board and comparing them with the values the design predicts. Where measured and predicted nodes disagree, the fault is nearby.",
      photo: {
        src: "/photos/ch3-l11-board-testing.jpg",
        alt: "Analysis at the bench",
        fileName: "US Navy 120215-N-RG587-184 Electronics Technician 3rd Class Chris Elmendorf tests the connectivity of a circuit board in the micro-miniature repair.jpg",
        credit: "U.S. Navy photo by Mass Communication Specialist Seaman Dean M. Cates",
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:US_Navy_120215-N-RG587-184_Electronics_Technician_3rd_Class_Chris_Elmendorf_tests_the_connectivity_of_a_circuit_board_in_the_micro-miniature_repair.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'SPICE MNA Matrix Engine: Modern circuit simulators (LTspice, Cadence Spectre) build this exact [G][V] = [I] matrix dynamically from the user schematic to solve DC operating points in milliseconds.',
    'Power Grid Load Flow Analysis: Electrical utility companies use extended nodal admittance matrices ([Y][V] = [I]) to balance gigawatts of power generation across national transmission lines.'
  ],
  realWorldNonIdeal: [
    'Real power supplies have non-zero internal resistance, which simply adds in series with R1 and R3, shifting the node voltages slightly downward under heavy load.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Build circuit on breadboard with precision resistors.',
      'Connect Left bench supply to 24.00 V and Right bench supply to 18.00 V.',
      'Set DMM to DC Volts (V=). Connect Black lead to 0V Ground.',
      'Probe Node 1: verify V1 = 12.68 V.',
      'Probe Node 2: verify V2 = 10.19 V.',
      'Measure voltage across R2 directly: verify ΔV_R2 = 2.49 V (12.68V - 10.19V = 2.49V).',
      'Insert DMM in series with R2: verify I_R2 = 1.25 A.'
    ],
    expectedReading: 'V1 = 12.68 V, V2 = 10.19 V, I_R2 = 1.25 A.',
    safetyPrecautions: ['Verify high wattage for R4 and R5 (R5 dissipates ~26W at 2.55A; use high-power ceramic resistors with heatsinks).']
  },
  commonMisconceptions: [
    {
      misconception: 'You must guess the true physical current directions correctly before setting up nodal equations.',
      scientificReality: 'You do NOT need to know the true current direction in advance. If you assume an arbitrary reference direction and the resulting solved current is negative, the true physical current simply flows in the opposite direction.'
    },
    {
      misconception: 'Nodal analysis and Mesh analysis yield different numerical answers for the same circuit.',
      scientificReality: 'Both methods are mathematically equivalent transformations of Maxwell’s lumped equations; both always yield the exact same physical branch voltages, currents, and powers.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Calculated node voltages do not satisfy KCL when checked',
      probableCause: 'Algebraic sign error during manual matrix inversion or wrong sign when moving constant source terms to the right-hand side',
      diagnosticCheck: 'Re-evaluate each KCL row by plugging solved voltages back into the original unsimplified nodal equations.',
      remedy: 'Correct the algebraic sign on the constant source current vector.'
    },
    {
      symptom: 'Linear equation system produces infinite or NaN results',
      probableCause: 'Matrix determinant is zero (det[G] = 0) caused by a floating sub-circuit with no connection to reference ground',
      diagnosticCheck: 'Verify that every node has at least one conductive path to the 0V reference ground.',
      remedy: 'Connect ground reference to the negative rail.'
    }
  ],
  hardwareApplication: 'SPICE engine development, linear circuit solvers, solar inverter microgrid load sharing, and analog computing networks.',
  practiceQuestions: [
    {
      id: 'q-ch3-11-1',
      question: 'In Nodal Analysis, what is the diagonal entry G_11 of the conductance matrix?',
      options: [
        'The resistance of the largest component',
        'The sum of all conductances directly connected to Node 1',
        'The product of all currents entering Node 1',
        'The negative sum of conductances between Node 1 and Node 2'
      ],
      correctOptionIndex: 1,
      explanation: 'By inspection, the diagonal term G_jj in a nodal conductance matrix is always the direct algebraic sum of all branch conductances connected to Node j.',
      hint: 'Recall the inspection rule for diagonal matrix terms.'
    },
    {
      id: 'q-ch3-11-2',
      question: 'When should an engineer strictly prefer Nodal Analysis over Mesh Analysis?',
      options: [
        'Whenever the circuit is non-planar (wires cannot be drawn without crossing in 2D)',
        'Whenever all resistors are equal',
        'Only when the circuit operates on AC power',
        'Only when there are no power sources'
      ],
      correctOptionIndex: 0,
      explanation: 'Mesh analysis is strictly valid only for planar circuits. For non-planar (3D) circuits, Nodal Analysis must always be used because nodes and KCL are independent of 2D graph embeddings.',
      hint: 'Think about planarity and 3D wire crossing.'
    }
  ],
  challengeProblem: {
    statement: 'A 3-node circuit has the following conductance matrix and source vector: [ 0.80, -0.30 ; -0.30, 0.70 ] · [V1 ; V2] = [ 4.0 ; 1.0 ]. (a) Calculate the determinant det(G). (b) Use Cramer’s Rule or matrix inversion to solve for exact node voltages V1 and V2. (c) If a 2.0 Ω resistor is connected between Node 1 and Node 2, calculate the current flowing through it.',
    solutionHint: 'det(G) = (0.8)(0.7) - (-0.3)(-0.3) = 0.56 - 0.09 = 0.47 S². Use V1 = det(G1)/0.47 and V2 = det(G2)/0.47.',
    numericalAnswer: '(a) det(G) = 0.47 S²; (b) V1 = 6.60 V, V2 = 4.255 V; (c) I_12 = (6.596 - 4.255) / 2.0 = 1.170 A.'
  },
  masteryCheck: {
    prompt: 'Summarize the 6-step algorithm for Nodal Analysis. Formulate the inspection rules for constructing [G][V] = [I] directly from a schematic.',
    rubricCriteria: [
      'Lists: 1) Select ground reference, 2) Label unknown node voltages, 3) Formulate KCL at each non-reference node, 4) Express currents in terms of node voltages, 5) Solve linear system, 6) Back-substitute to find branch currents.',
      'Explains diagonal G_jj = sum of connected conductances.',
      'Explains off-diagonal G_jk = negative mutual conductance.',
      'Explains current vector entry I_j = net source current entering node j.'
    ]
  },
  bookReferences: [
    {
      bookId: 'electric-circuits-nilsson',
      bookTitle: 'Electric Circuits',
      author: 'James W. Nilsson & Susan A. Riedel',
      chapter: 'Chapter 4: Techniques of Circuit Analysis',
      pageNumber: 94,
      sectionTitle: '4.2 The Node-Voltage Method',
      quoteSnippet: 'The node-voltage method enables us to describe the behavior of any electrical circuit using a minimal number of simultaneous algebraic equations.'
    }
  ],
  punjabiSummary: 'ਅਣਜਾਣ ਸਰਕਟਾਂ ਨੂੰ ਹੱਲ ਕਰਨ ਦਾ ਪੱਕਾ ਤਰੀਕਾ (Nodal Analysis):\n1. ਇੱਕ ਨੋਡ ਨੂੰ 0V ਰੈਫਰੈਂਸ ਗਰਾਊਂਡ (Ground) ਮੰਨੋ।\n2. ਬਾਕੀ ਸਾਰੇ ਮੁੱਖ ਨੋਡਾਂ ਦੇ ਵੋਲਟੇਜ ਨਾਮ (V1, V2...) ਰੱਖੋ।\n3. ਹਰੇਕ ਨੋਡ ’ਤੇ KCL ਨਿਯਮ ਲਗਾਓ: (V_node - V_other)/R ਕਰਕੇ ਕਰੰਟ ਸਮੀਕਰਨਾਂ ਬਣਾਓ।\n4. ਮੈਟ੍ਰਿਕਸ [G][V] = [I] ਬਣਾ ਕੇ ਕ੍ਰੈਮਰ ਰੂਲ (Cramer’s Rule) ਜਾਂ ਐਲੀਮੀਨੇਸ਼ਨ ਨਾਲ V1, V2 ਦੇ ਮੁੱਲ ਕੱਢੋ।\n5. ਵੋਲਟੇਜ ਮਿਲਣ ਤੋਂ ਬਾਅਦ ਹਰੇਕ ਸ਼ਾਖਾ ਦਾ ਕਰੰਟ (I = ΔV/R) ਆਸਾਨੀ ਨਾਲ ਨਿਕਲ ਜਾਂਦਾ ਹੈ।'
};
