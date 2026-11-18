import { CurriculumLesson } from '../../types';

export const ch3_lesson2_nodes_branches_loops: CurriculumLesson = {
  id: 'ch3_l2_nodes_branches_loops',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 2: Nodes, Branches, and Loops',
  shortDescription: 'Master circuit topological graph theory: rigorous definitions of nodes, essential nodes, branches, loops, meshes, reference nodes, and the Euler-Poincaré network theorem for systematic circuit analysis.',
  estimatedMinutes: 30,
  learningObjectives: [
    'Define and identify nodes, essential nodes (junctions with 3+ connections), and reference ground in any schematic.',
    'Differentiate between physical wire layout and electrical topological nodes.',
    'Identify branches, essential branches, closed paths, loops, and planar meshes.',
    'Apply the Euler-Poincaré formula M = B - N + 1 to find the exact count of independent KVL mesh equations.',
    'Determine the number of independent KCL nodal equations (N - 1) required to solve arbitrary networks.'
  ],
  prerequisites: ['ch3_l1_what_is_a_circuit'],
  whyItMatters: 'Before writing circuit equations or configuring SPICE netlists, you must correctly identify nodes and independent loops. Misidentifying nodes leads to redundant equations, singular matrix errors in simulators, or incorrect manual solutions.',
  intuitionAnalogy: 'Think of a plumbing system: a Node is any pipe junction where water is at the same pressure; an Essential Node is a T-junction or cross-fitting splitting water 3 or more ways; a Branch is a pipe containing a valve or pump; a Mesh is an enclosed open window in a 2D grid of pipes that has no other pipes crossing through its center.',
  microscopicPhysics: 'In circuit analysis under the lumped-parameter discipline, all metallic interconnecting wires are treated as ideal zero-resistance conductors. Consequently, the entire continuous surface of a connected conductor is an equipotential region (∇V = 0 along the wire). Regardless of how long or convoluted the physical copper trace is, every point on that connected conductor constitutes the exact same electrical Node.',
  formalDefinition: 'In circuit graph theory:\n- Node: A point or equipotential region of connection between two or more circuit elements.\n- Essential Node: A node where three or more circuit elements join together.\n- Branch: A path that connects two nodes and contains exactly one two-terminal circuit element.\n- Essential Branch: A path connecting two essential nodes without passing through any intermediate essential nodes.\n- Loop: Any closed conductive path in a network that passes through each node no more than once.\n- Mesh: A loop that encloses no other loops inside it (strictly valid only for planar circuits).',
  coreTheory: 'Circuit topology is governed by fundamental graph-theoretic relationships:\n1. For a connected circuit with N total nodes and B total branches, the number of independent Kirchhoff’s Current Law (KCL) equations is N_KCL = N - 1.\n2. The number of independent Kirchhoff’s Voltage Law (KVL) loop equations is M = B - N + 1 (equal to the number of fundamental meshes in a planar network).\n3. Using essential nodes (N_e) and essential branches (B_e) simplifies large circuits: M = B_e - N_e + 1.\n4. Planar Circuit: A circuit that can be drawn in a 2D plane with zero crossing wires. Mesh analysis is valid ONLY for planar circuits; Nodal analysis is universally applicable to planar and non-planar (3D) circuits.',
  mathematicalModel: [
    {
      id: 'eq-ch3-2-euler-topology',
      name: 'Euler-Poincaré Network Topology Formula (Independent Meshes)',
      latex: 'M = B - N + 1 = B_e - N_e + 1',
      plain: 'M = B - N + 1',
      variables: [
        { symbol: 'M', meaning: 'Number of Independent Meshes / KVL Loops', unit: 'Integer Count' },
        { symbol: 'B', meaning: 'Total Number of Branches', unit: 'Integer Count' },
        { symbol: 'N', meaning: 'Total Number of Nodes', unit: 'Integer Count' },
        { symbol: 'B_e', meaning: 'Number of Essential Branches', unit: 'Integer Count' },
        { symbol: 'N_e', meaning: 'Number of Essential Nodes', unit: 'Integer Count' }
      ],
      workedSubstitution: 'For a bridge circuit with B = 6 branches and N = 4 nodes: M = 6 - 4 + 1 = 3 independent meshes',
      result: '3 Independent Meshes'
    },
    {
      id: 'eq-ch3-2-kcl-independent',
      name: 'Independent Nodal Equations Count',
      latex: 'N_{\\text{KCL}} = N - 1 = N_e - 1',
      plain: 'N_KCL = N - 1',
      variables: [
        { symbol: 'N_KCL', meaning: 'Number of Independent Node Voltage Equations', unit: 'Integer Count' },
        { symbol: 'N', meaning: 'Total Number of Nodes in Network', unit: 'Integer Count' }
      ],
      workedSubstitution: 'For N = 4 nodes: N_KCL = 4 - 1 = 3 independent node equations',
      result: '3 Independent KCL Equations'
    }
  ],
  derivationSteps: [
    'Let a connected circuit graph possess N nodes and B branches.',
    'A Tree of the graph is defined as a connected sub-graph containing all N nodes but containing ZERO closed loops.',
    'Any tree spanning N nodes must contain exactly (N - 1) branches (called Tree Branches).',
    'The remaining branches that are not part of the tree are called Links or Chords. The number of links is L = B - (N - 1) = B - N + 1.',
    'Every single link, when placed back into the tree, closes exactly ONE unique independent loop (a fundamental loop).',
    'Therefore, the total number of linearly independent KVL loop equations is identically equal to the number of links: M = B - N + 1.'
  ],
  assumptions: [
    'Lumped element network with connected graph topology (no galvanically isolated sub-networks).',
    'Wires are ideal equipotential connections with zero resistance.'
  ],
  workedExample: {
    problemStatement: 'Analyze the double-ladder bridge circuit shown in the diagram. It has 1 DC voltage source (V1) and 6 resistors (R1 through R6). (a) Identify and label all electrical nodes and determine which ones are essential nodes. (b) Count total branches B and essential branches B_e. (c) Calculate the number of independent KCL equations and independent KVL mesh equations.',
    givenValues: {
      'Voltage Sources': '1 (V1)',
      'Resistors': '6 (R1, R2, R3, R4, R5, R6)',
      'Total Components': '7 components'
    },
    stepByStepSolution: [
      'Step 1: Identify all nodes. Node 1: Top rail connecting V1 and R1. Node 2: Top junction connecting R1, R2, R3. Node 3: Top-right junction connecting R3, R4. Node 4: Mid-bridge connection connecting R5, R2, R6. Node 5: Bottom return 0V rail connecting V1, R5, R6, R4. Total Nodes N = 5.',
      'Step 2: Check essential nodes (3+ connections): Node 1 connects 2 elements (V1, R1 -> simple node). Node 2 connects 3 elements (R1, R2, R3 -> essential). Node 3 connects 2 elements (R3, R4 -> simple node). Node 4 connects 3 elements (R5, R2, R6 -> essential). Node 5 connects 4 elements (V1, R5, R6, R4 -> essential). Essential Nodes N_e = 3 (Nodes 2, 4, 5).',
      'Step 3: Count total branches: Every individual component is a branch. Total Branches B = 7.',
      'Step 4: Count essential branches (paths between essential nodes): Path 1: (V1 + R1) connecting Node 5 to Node 2. Path 2: R2 connecting Node 2 to Node 4. Path 3: (R3 + R4) connecting Node 2 to Node 5. Path 4: R5 connecting Node 4 to Node 5. Path 5: R6 connecting Node 4 to Node 5. Essential Branches B_e = 5.',
      'Step 5: Calculate independent KCL equations: Using all nodes: N - 1 = 5 - 1 = 4. Using essential nodes: N_e - 1 = 3 - 1 = 2 equations (Node 2 and Node 4).',
      'Step 6: Calculate independent KVL mesh equations: M = B - N + 1 = 7 - 5 + 1 = 3 meshes. Check using essential variables: M = B_e - N_e + 1 = 5 - 3 + 1 = 3 meshes. Both methods yield 3 independent meshes.'
    ],
    finalAnswer: 'Total Nodes N = 5 (Essential N_e = 3); Total Branches B = 7 (Essential B_e = 5); Independent KCL = 4 in total (N − 1 = 5 − 1), of which 2 sit at essential nodes (N_e − 1 = 3 − 1); Independent KVL Meshes M = 3'
  },
  circuitDiagram: {
    title: 'Topological Analysis of a Multi-Mesh Resistive Network',
    circuitId: 'ch3-topology-multimesh',
    type: 'SCHEMATIC',
    asciiDiagram: `              [Node 1]           [Node 2 (Essential)]           [Node 3]
                 +-----[ R1 ]--------------+-------------[ R3 ]----+
                 |                         |                       |
               +---+                     +---+                   +---+
               | + |                     |   |                   |   |
          (V1) |   |                (R2) |   |              (R4) |   |
               | - |                     |   |                   |   |
               +---+                     +---+                   +---+
                 |                         |                       |
                 |                 [Node 4 (Essential)]            |
                 |                  +------+------+                |
                 |                  |             |                |
                 |                +---+         +---+              |
                 |           (R5) |   |    (R6) |   |              |
                 |                +---+         +---+              |
                 |                  |             |                |
                 +------------------+------+------+----------------+
                               [Node 5 (Essential Ground: 0V)]`,
    schematicNodes: [
      'Node 1: Simple node between V1(+) and R1',
      'Node 2: Essential node joining R1, R2, R3',
      'Node 3: Simple node between R3 and R4',
      'Node 4: Essential node joining R2, R5, R6',
      'Node 5: Essential Reference Ground joining V1(-), R5, R6, R4'
    ],
    diagramExplanation: {
      whatItRepresents: 'A multi-mesh planar network illustrating simple vs essential nodes, independent branches, and non-overlapping interior meshes.',
      keyParts: ['Voltage Source V1', 'Resistors R1-R6', 'Essential Nodes 2, 4, 5', 'Mesh 1 (Left window)', 'Mesh 2 (Bottom-center window)', 'Mesh 3 (Right window)'],
      signalRelationships: 'Kirchhoff’s Current Law applies to every node, but writing equations for only essential nodes reduces matrix size from 4x4 down to 2x2.',
      whatToNotice: 'Node 5 spans the entire bottom horizontal line; despite drawing 4 vertical connections, it is physically and electrically ONE single node.',
      commonMistake: 'Treating every corner of a drawn wire box as a distinct node, resulting in redundant trivial equations (e.g. V_corner1 = V_corner2).'
    }
  },
  visuals: [
    {
      id: "ch3-l02-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "A city of junctions: circuit board traces",
      caption: "Every place these copper traces meet a component leg is a node, and every trace between two nodes is a branch. Reading a board topologically — nodes, branches, loops — is the first move of every circuit analysis in this chapter.",
      photo: {
        src: "/photos/ch3-l02-pcb-closeup.jpg",
        alt: "A city of junctions: circuit board traces",
        fileName: "Close-up of a VHS Player Circuit Board 2.jpg",
        credit: "DiscoA340",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Close-up_of_a_VHS_Player_Circuit_Board_2.jpg",
      },
    },
    {
      id: "ch3-l02-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Nodes, branches and loops, marked",
      caption: "Three junctions on the top rail are essential nodes; the whole bottom rail is a fourth, because a perfect conductor is all at one potential. Five branches join them, and the two window loops plus the outer loop are the three closed paths KVL will walk.",
      primary: true,
      diagramId: "ch3-d-nodes-branches",
    },
    {
      id: "ch3-l02-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Count like an engineer",
      caption: "The routine never changes: mark the nodes first (a whole rail counts once), count the branches between them, then trace the window loops plus the outer loop. Getting these three numbers right tells you how many equations a circuit needs.",
      diagramId: "ch3-p-counting-method",
    },
    {
      id: "ch3-l02-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Nodes in the wall: a wiring junction box",
      caption: "This junction box is a physical node: several cables meet, and every ampere that flows in through one cable must leave through the others. Electricians and circuit theorists are applying the same conservation idea at different scales.",
      photo: {
        src: "/photos/ch3-l02-junction-box.jpg",
        alt: "Nodes in the wall: a wiring junction box",
        fileName: "Junction box with wire nuts.JPG",
        credit: "Dmitry G",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Junction_box_with_wire_nuts.JPG",
      },
    },
  ],
  practicalInterpretation: [
    'SPICE Netlist Node Numbering: In SPICE simulators, the reference ground node MUST always be assigned number 0. All other nodes are assigned alphanumeric names or positive integers (1, 2, 3...).',
    'PCB Ground Planes as Massive Nodes: A copper ground plane on Layer 2 of a 4-layer PCB represents a single distributed electrical node providing low-inductance return paths for thousands of component pins.'
  ],
  realWorldNonIdeal: [
    'At high frequencies (> 100 MHz), PCB traces exhibit parasitic inductance and capacitance, causing a single trace to behave as a distributed transmission line rather than a lumped single node.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Select a reference node (e.g. Node 5 Ground 0V) and clip the Black DMM lead to it securely.',
      'Set DMM selector to DC Volts (V=).',
      'Probe Node 1 to measure Node 1 voltage relative to Ground (reads V1).',
      'Probe Node 2 to measure Node 2 potential V_2.',
      'Probe multiple physical points along the copper trace of Node 2: verify voltage is identical everywhere on that trace (ΔV < 0.1 mV).',
      'To measure branch voltage across R2 directly: touch Red probe to Node 2 and Black probe to Node 4 (reads V_2 - V_4).'
    ],
    expectedReading: 'Stable node potentials with zero voltage difference along the same physical copper trace.',
    safetyPrecautions: ['Ensure black reference clip does not slip and bridge adjacent component pins.']
  },
  commonMisconceptions: [
    {
      misconception: 'Every corner or bend in a schematic wire is a separate electrical node.',
      scientificReality: 'A node is the entire continuous conductive region between components. Bends, corners, and wire lengths do not change the electrical node.'
    },
    {
      misconception: 'Mesh analysis can be applied to any arbitrary electrical circuit.',
      scientificReality: 'Mesh analysis is strictly limited to planar circuits (circuits that can be drawn in 2D with zero crossing wires). For non-planar 3D circuits, Nodal Analysis must be used.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Simulation fails with "Matrix Singular" or "Floating Node" error',
      probableCause: 'A node has no DC conductive path to Ground (Node 0) or reference node was omitted',
      diagnosticCheck: 'Check SPICE schematic for isolated transformer secondaries or series capacitors without a high-value DC bias resistor to Ground (Node 0).',
      remedy: 'Add a 10 MΩ pull-down resistor from the floating node to Ground (Node 0) to provide a DC convergence path.'
    },
    {
      symptom: 'Hand calculations yield fewer equations than unknowns, making matrix unsolvable',
      probableCause: 'Included dependent (redundant) outer boundary loops instead of strictly independent meshes',
      diagnosticCheck: 'Calculate M = B - N + 1. Confirm that each loop chosen includes at least one branch not present in any previously selected loop.',
      remedy: 'Select only the interior "window pane" meshes to guarantee mathematical linear independence.'
    }
  ],
  hardwareApplication: 'SPICE simulation netlist architecture, automated schematic capture tools (Altium, KiCad), and automated PCB design rule checking (DRC).',
  practiceQuestions: [
    {
      id: 'q-ch3-2-1',
      question: 'A planar circuit consists of 8 branches and 5 nodes. How many independent KVL mesh equations are required to completely describe the circuit?',
      options: [
        '4 mesh equations',
        '3 mesh equations',
        '8 mesh equations',
        '5 mesh equations'
      ],
      correctOptionIndex: 0,
      explanation: 'Using the Euler-Poincaré network formula: M = B - N + 1 = 8 - 5 + 1 = 4 independent mesh equations.',
      hint: 'Apply M = B - N + 1 directly.'
    },
    {
      id: 'q-ch3-2-2',
      question: 'What constitutes an "Essential Node" in electrical network graph theory?',
      options: [
        'Any point where two components are connected in series',
        'A junction where three or more circuit elements join together',
        'The positive terminal of the power supply',
        'The earth ground rod connected to mains power'
      ],
      correctOptionIndex: 1,
      explanation: 'An essential node is formally defined as a junction where 3 or more circuit branches meet. Simple 2-element connections are ordinary nodes.',
      hint: 'Count the number of branches meeting at the junction.'
    }
  ],
  challengeProblem: {
    statement: 'A cube resistor network is constructed by placing twelve 1.0 Ω resistors along the 12 edges of a cube. (a) Count total nodes N and branches B. (b) Is the cube network planar? Can it be flattened into 2D without crossing lines? (c) Calculate the number of independent mesh equations M = B - N + 1.',
    solutionHint: 'A cube has 8 vertices (nodes) and 12 edges (branches). A cube graph can be projected onto a 2D plane (Schlegel diagram) with 5 interior faces plus 1 outer face.',
    numericalAnswer: 'Nodes N = 8; Branches B = 12; The network is planar (M = 12 - 8 + 1 = 5 independent meshes).'
  },
  masteryCheck: {
    prompt: 'Given a complex schematic, explain step-by-step how to identify the minimal set of independent equations needed for Nodal Analysis versus Mesh Analysis.',
    rubricCriteria: [
      'States that Nodal Analysis requires identifying essential nodes N_e and writing (N_e - 1) KCL equations.',
      'States that Mesh Analysis requires verifying planarity and writing M = B_e - N_e + 1 KVL equations.',
      'Explains why one reference node is set to 0V (ground datum) to establish a baseline for remaining node voltages.'
    ]
  },
  bookReferences: [
    {
      bookId: 'fundamentals-electric-circuits',
      bookTitle: 'Fundamentals of Electric Circuits',
      author: 'Charles K. Alexander & Matthew N. O. Sadiku',
      chapter: 'Chapter 2: Elementary Circuit Laws',
      pageNumber: 35,
      sectionTitle: '2.3 Nodes, Branches, and Loops',
      quoteSnippet: 'A branch represents a single element such as a voltage source or a resistor. A node is the point of connection between two or more branches. A loop is any closed path in a circuit.'
    }
  ],
  punjabiSummary: 'ਸਰਕਟ ਗ੍ਰਾਫ਼ ਥਿਊਰੀ (Circuit Topology) ਵਿੱਚ: \n1. Node (ਨੋਡ) ਉਹ ਬਿੰਦੂ ਹੁੰਦਾ ਹੈ ਜਿੱਥੇ ਦੋ ਜਾਂ ਦੋ ਤੋਂ ਵੱਧ ਪੁਰਜ਼ੇ ਆਪਸ ਵਿੱਚ ਜੁੜਦੇ ਹਨ।\n2. Essential Node (ਮੁੱਖ ਨੋਡ) ਉਹ ਜੰਕਸ਼ਨ ਹੁੰਦਾ ਹੈ ਜਿੱਥੇ 3 ਜਾਂ ਉਸ ਤੋਂ ਵੱਧ ਸ਼ਾਖਾਵਾਂ (branches) ਮਿਲਦੀਆਂ ਹਨ।\n3. Branch (ਬ੍ਰਾਂਚ) ਦੋ ਨੋਡਾਂ ਵਿਚਕਾਰ ਲੱਗਿਆ ਇੱਕ ਸਿੰਗਲ ਪੁਰਜ਼ਾ ਹੁੰਦਾ ਹੈ।\n4. Loop (ਲੂਪ) ਕੋਈ ਵੀ ਬੰਦ ਰਸਤਾ ਹੁੰਦਾ ਹੈ।\n5. Mesh (ਮੈਸ਼) ਇੱਕ ਅਜਿਹਾ ਲੂਪ ਹੁੰਦਾ ਹੈ ਜਿਸਦੇ ਅੰਦਰ ਕੋਈ ਹੋਰ ਲੂਪ ਨਾ ਹੋਵੇ (ਜਿਵੇਂ ਖਿੜਕੀ ਦਾ ਇੱਕ ਸ਼ੀਸ਼ਾ)।\nਸੁਤੰਤਰ ਸਮੀਕਰਨਾਂ ਦੀ ਗਿਣਤੀ M = B - N + 1 ਫਾਰਮੂਲੇ ਨਾਲ ਪਤਾ ਕੀਤੀ ਜਾਂਦੀ ਹੈ।'
};
