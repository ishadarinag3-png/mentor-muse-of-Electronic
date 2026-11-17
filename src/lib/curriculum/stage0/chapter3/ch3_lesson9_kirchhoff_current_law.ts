import { CurriculumLesson } from '../../types';

export const ch3_lesson9_kirchhoff_current_law: CurriculumLesson = {
  id: 'ch3_l9_kirchhoff_current_law',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 9: Kirchhoff’s Current Law (KCL)',
  shortDescription: 'Master Kirchhoff’s Current Law: physical foundation in charge conservation and Maxwell’s continuity equation, formal node equations, supernode analysis, sign conventions, and systematic node voltage formulations.',
  estimatedMinutes: 30,
  learningObjectives: [
    'State Kirchhoff’s Current Law (KCL) formally as both ∑ I_in = ∑ I_out and the algebraic sum ∑ I_k = 0.',
    'Explain the physical origin of KCL derived from the conservation of electric charge and the charge continuity equation ∇ · J = -∂ρ/∂t.',
    'Construct generalized Gaussian surfaces around single nodes and multi-node supernodes.',
    'Determine the exact number of linearly independent KCL equations (N - 1) for an N-node network.',
    'Formulate nodal equations in terms of node voltages to solve for unknown branch currents.'
  ],
  prerequisites: ['ch2_l1_charge_circuit_quantity', 'ch3_l2_nodes_branches_loops', 'ch3_l5_parallel_circuits'],
  whyItMatters: 'KCL is one of the two foundational pillars of electrical network theory. It forms the algorithmic mathematical engine behind every SPICE circuit simulator (through Modified Nodal Analysis) and guarantees that charge cannot mysteriously vanish or accumulate on circuit traces.',
  intuitionAnalogy: 'Think of a 4-way plumbing pipe junction: water is an incompressible fluid. If 5 liters per second enter from Pipe A and 3 liters per second enter from Pipe B, exactly 8 liters per second MUST exit through Pipes C and D combined. The junction cannot store or create water.',
  microscopicPhysics: 'In electromagnetic theory, the charge continuity equation is ∇ · J = -∂ρ/∂t. Under the lumped circuit discipline (low frequency, quasi-static fields), the net charge density accumulation at any metallic conductor junction is identically zero (∂ρ/∂t = 0). Integrating over a closed surface enclosing the node yields ∯ J · dA = dq/dt = 0, proving that the net algebraic flux of electric current entering any closed boundary is zero.',
  formalDefinition: 'Kirchhoff’s Current Law (KCL) states that the algebraic sum of all electric currents entering any electrical node (or generalized closed boundary / supernode) at any instant of time is identically equal to zero: ∑_{k=1}^n I_k = 0.',
  coreTheory: 'Key governing principles of KCL:\n1. Standard Sign Conventions:\n   - Convention A: Currents entering a node are POSITIVE (+); currents exiting are NEGATIVE (-).\n   - Convention B: ∑ I_{entering} = ∑ I_{exiting}.\n2. Independent Equation Rule: For a circuit containing N total nodes, exactly (N - 1) linearly independent KCL equations can be written. The N-th equation is linearly dependent (redundant).\n3. Supernode Concept: A supernode is a closed surface enclosing two or more nodes (typically formed when an ideal voltage source is connected between two non-ground nodes). KCL applies equally to the entire supernode boundary: ∑ I_{entering\\ supernode} = 0.\n4. Formulation with Node Voltages: Using Ohm’s Law, branch currents exiting node A toward node B through resistor R are expressed as I_{AB} = (V_A - V_B) / R.',
  mathematicalModel: [
    {
      id: 'eq-ch3-9-kcl-sum',
      name: 'Kirchhoff’s Current Law (Algebraic Form)',
      latex: '\\sum_{k=1}^{n} I_k = 0 \\iff \\sum I_{\\text{in}} = \\sum I_{\\text{out}}',
      plain: 'sum(I_k) = 0 <=> sum(I_in) = sum(I_out)',
      variables: [
        { symbol: 'I_k', meaning: 'Branch Current entering/exiting node k', unit: 'Amperes (A)' },
        { symbol: 'n', meaning: 'Number of branches connected to node', unit: 'Dimensionless Count' }
      ],
      workedSubstitution: 'At Node 1: +10A (in) - 4A (out) - 6A (out) = 0 A',
      result: '0.00 Amperes (Conserved)'
    },
    {
      id: 'eq-ch3-9-nodal-branch',
      name: 'Nodal Branch Current Formulation',
      latex: 'I_{jk} = \\frac{V_j - V_k}{R_{jk}} + I_{\\text{source}}',
      plain: 'I_jk = (V_j - V_k)/R_jk + I_source',
      variables: [
        { symbol: 'I_jk', meaning: 'Current leaving Node j toward Node k', unit: 'Amperes (A)' },
        { symbol: 'V_j', meaning: 'Electric Potential at Node j', unit: 'Volts (V)' },
        { symbol: 'V_k', meaning: 'Electric Potential at Node k', unit: 'Volts (V)' },
        { symbol: 'R_jk', meaning: 'Interconnecting Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'I_12 = (12.0V - 4.0V) / 8.0Ω = 8.0V / 8.0Ω = 1.0 A',
      result: '1.00 Ampere'
    }
  ],
  derivationSteps: [
    'Start from Maxwell’s 4th equation with Maxwell’s correction: ∇ × H = J + ∂D/∂t.',
    'Take the spatial divergence of both sides: ∇ · (∇ × H) = ∇ · J + ∂(∇ · D)/∂t.',
    'The divergence of any vector curl is mathematically identically zero: 0 = ∇ · J + ∂(∇ · D)/∂t.',
    'Substitute Gauss’s Law (∇ · D = ρ) into the expression: ∇ · J + ∂ρ/∂t = 0 (Continuity Equation).',
    'Under the lumped-parameter abstraction, no net volume charge accumulation occurs at a metallic node: ∂ρ/∂t = 0.',
    'Therefore, ∇ · J = 0. Applying Gauss’s Divergence Theorem over a volume V bounded by closed surface S gives: ∯_S J · dA = 0.',
    'Because current is I = ∬ J · dA, this proves ∑ I_k = 0 for any closed node boundary (Q.E.D.).'
  ],
  assumptions: [
    'Quasi-static electromagnetic regime where propagation delays across node dimensions are negligible.',
    'No localized net charge accumulation on nodes (ideal lumped circuit model).'
  ],
  workedExample: {
    problemStatement: 'In the 3-branch node shown in the schematic, a current source supplies I_s = 5.0 A into Node A. Three resistors are connected from Node A to ground: R1 = 10.0 Ω, R2 = 20.0 Ω, and an unknown resistor R3. A multimeter measures the voltage at Node A to be V_A = 24.0 V relative to ground. (a) Calculate the currents I1 and I2 flowing through R1 and R2. (b) Apply KCL at Node A to find the current I3 flowing through R3. (c) Determine the exact resistance value of R3.',
    givenValues: {
      'Source Current (I_s)': '5.0 A (Entering Node A)',
      'Node Voltage (V_A)': '24.0 V (Relative to Ground)',
      'Resistor R1': '10.0 Ω',
      'Resistor R2': '20.0 Ω'
    },
    stepByStepSolution: [
      'Step 1: Write the KCL equation at Node A: ∑ I_in = ∑ I_out => I_s = I1 + I2 + I3.',
      'Step 2: Calculate current through R1 using Ohm’s Law: I1 = (V_A - 0V) / R1 = 24.0 V / 10.0 Ω = 2.40 A.',
      'Step 3: Calculate current through R2 using Ohm’s Law: I2 = (V_A - 0V) / R2 = 24.0 V / 20.0 Ω = 1.20 A.',
      'Step 4: Solve KCL equation for I3: I3 = I_s - I1 - I2 = 5.00 A - 2.40 A - 1.20 A = 1.40 A.',
      'Step 5: Calculate resistance R3 using Ohm’s Law: R3 = V_A / I3 = 24.0 V / 1.40 A = 17.143 Ω.',
      'Step 6: Verify KCL: 5.00 A (in) = 2.40 A + 1.20 A + 1.40 A (out) = 5.00 A (Exact balance).'
    ],
    finalAnswer: 'I1 = 2.40 A; I2 = 1.20 A; I3 = 1.40 A; Resistance R3 = 17.14 Ω'
  },
  circuitDiagram: {
    title: 'KCL Current Node Summation & Supernode Boundary',
    circuitId: 'ch3-kcl-node-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      [ Ideal Current Source: I_s = 5.0 A ]
                         |
                         | I_s = 5.00 A (Entering Node A)
                         v
      =================[ NODE A: V_A = 24.0 V ]=================
         |                          |                          |
         | I1 = 2.40 A              | I2 = 1.20 A              | I3 = 1.40 A
         v                          v                          v
       +---+                      +---+                      +---+
       |   | R1 = 10.0 Ω          |   | R2 = 20.0 Ω          |   | R3 = 17.14 Ω
       |   | (P1 = 57.6 W)        |   | (P2 = 28.8 W)        |   | (P3 = 33.6 W)
       +---+                      +---+                      +---+
         |                          |                          |
      ---+--------------------------+--------------------------+---
      =================[ REFERENCE GROUND: 0.0 V ]===============
        KCL Sum at Node A: (+5.00 A) - (2.40 A + 1.20 A + 1.40 A) = 0.00 A`,
    schematicNodes: [
      'Node A (Top Bus): Essential Node at +24.0V Potential',
      'Node 0 (Bottom Bus): Common 0V Reference Ground'
    ],
    diagramExplanation: {
      whatItRepresents: 'A multi-branch node demonstrating KCL: the incoming source current exactly equals the sum of the three outgoing branch currents.',
      keyParts: ['Current Source I_s (5A)', 'Branch 1 Resistor R1', 'Branch 2 Resistor R2', 'Branch 3 Resistor R3', 'Essential Node A', 'Ground Rail 0V'],
      signalRelationships: 'Because all three resistors connect between Node A (+24V) and Ground (0V), they each draw current independently according to Ohm’s Law.',
      whatToNotice: 'The algebraic sum of currents leaving Node A is +2.4A + 1.2A + 1.4A - 5.0A = 0.0A.',
      commonMistake: 'Writing KCL equations with mismatched sign conventions (e.g. treating both entering and exiting currents as positive numbers on the same side of the equation).'
    }
  },
  visuals: [
    {
      id: "ch3-l09-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Flows that merge: two rivers become one",
      caption: "Where the Inn meets the Salzach, the flows simply add — water is neither created nor destroyed at the junction. Charge at an electrical node obeys the same bookkeeping, and Kirchhoff's current law is that bookkeeping written as an equation.",
      photo: {
        src: "/photos/ch3-l09-confluence.jpg",
        alt: "Flows that merge: two rivers become one",
        fileName: "Aerial image of the confluence of the Inn and Salzach (view from the west).jpg",
        credit: "Carsten Steger",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Aerial_image_of_the_confluence_of_the_Inn_and_Salzach_(view_from_the_west).jpg",
      },
    },
    {
      id: "ch3-l09-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "One node, balanced books",
      caption: "The source pushes 5.00 A into node A; the three resistors carry 2.40 A, 1.20 A and 1.40 A away to ground. In equals out to the last milliampere, because a node cannot store charge — whatever arrives must leave.",
      primary: true,
      diagramId: "ch3-d-kcl-node",
    },
    {
      id: "ch3-l09-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The KCL routine",
      caption: "Pick a node, mark its currents with a consistent sign convention, write ΣI = 0, and solve for the node voltage. Repeated at every essential node, this routine — nodal analysis — solves most of the circuits in this chapter.",
      diagramId: "ch3-p-kcl-method",
    },
    {
      id: "ch3-l09-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "KCL behind the panel: a distribution board",
      caption: "One feed enters this board and a dozen branch circuits leave it. The main breaker's current is, at every instant, the sum of the branch currents — KCL enforced by copper. It is also why the board is where electricians go to find where current is going.",
      photo: {
        src: "/photos/ch3-l09-distribution-board.jpg",
        alt: "KCL behind the panel: a distribution board",
        fileName: "Distribution board in Slovakia 05.jpg",
        credit: "Oto Zapletal",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Distribution_board_in_Slovakia_05.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Residual Current Devices (RCD / GFCI): A Ground Fault Circuit Interrupter continuously monitors KCL on the Live and Neutral AC wires. If I_live - I_neutral ≠ 0 (even a 5 mA leak to human earth), KCL is violated and the breaker trips in <25 milliseconds to prevent electrocution.',
    'DC-DC Converter Output Node Summation: In multi-phase VRMs powering CPU cores, 8 to 16 buck converter phases sum their currents at the Vcore power plane node to deliver 200A of ripple-free current.'
  ],
  realWorldNonIdeal: [
    'At high frequencies (GHz domain), parasitic capacitance from PCB traces to chassis ground acts as an AC leakage path, causing high-frequency current to leave the trace through displacement current, requiring full electromagnetic wave analysis.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Assemble the 3-branch circuit on breadboard.',
      'Set bench supply to constant current mode (5.00 A).',
      'Measure voltage at Node A with DMM in DC Volts (reads 24.0 V).',
      'Insert DMM in series with Branch 1 (reads 2.40 A).',
      'Insert DMM in series with Branch 2 (reads 1.20 A).',
      'Insert DMM in series with Branch 3 (reads 1.40 A).',
      'Sum the three branch ammeter readings: 2.40 + 1.20 + 1.40 = 5.00 A (Matches supply ammeter).'
    ],
    expectedReading: 'Sum of outgoing branch currents equals 5.00 A.',
    safetyPrecautions: ['High current (5A) requires heavy gauge wire and high-power resistors to prevent overheating.']
  },
  commonMisconceptions: [
    {
      misconception: 'Current can accumulate or get stored inside a standard circuit node.',
      scientificReality: 'A node has zero physical capacitance under the lumped circuit model; every coulomb of charge entering a node must be balanced by exactly one coulomb exiting at the identical instant.'
    },
    {
      misconception: 'KCL only applies to single solder joints, not to whole circuits.',
      scientificReality: 'KCL applies to ANY closed boundary (supernode, integrated circuit, complete printed circuit board, or entire building). The total current entering a black box must equal total current leaving it.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'GFCI / RCD safety breaker trips instantly when an appliance is plugged in',
      probableCause: 'Current leakage to earth ground through moisture or damaged insulation, violating KCL (I_live ≠ I_neutral)',
      diagnosticCheck: 'Measure insulation resistance between Live wire and Earth ground with a 500V Megohmmeter (must be > 1.0 MΩ).',
      remedy: 'Dry appliance or replace defective heating element with deteriorated internal ceramic insulation.'
    },
    {
      symptom: 'Nodal voltage calculation does not match SPICE simulation',
      probableCause: 'Forgot to include one connected branch when writing the KCL node equation',
      diagnosticCheck: 'Count the physical branches meeting at the node and ensure the number of terms in your KCL equation matches exactly.',
      remedy: 'Add missing branch term (V_node - V_other)/R into the nodal equation.'
    }
  ],
  hardwareApplication: 'GFCI/RCD safety circuit breakers, Modified Nodal Analysis in SPICE solvers, power plane current summing, and current-mode DC-DC controllers.',
  practiceQuestions: [
    {
      id: 'q-ch3-9-1',
      question: 'Four wires meet at a single circuit junction. Currents entering the junction are I1 = 3.0 A and I2 = 4.5 A. One wire carries current I3 = 2.0 A away from the junction. What is the current I4 in the fourth wire, and which direction does it flow?',
      options: [
        '5.5 A exiting the junction',
        '5.5 A entering the junction',
        '9.5 A exiting the junction',
        '0.5 A entering the junction'
      ],
      correctOptionIndex: 0,
      explanation: 'By KCL: ∑ I_in = ∑ I_out => 3.0 A + 4.5 A = 2.0 A + I4 => 7.5 A = 2.0 A + I4 => I4 = 5.5 A exiting the junction.',
      hint: 'Set sum of entering currents equal to sum of exiting currents.'
    },
    {
      id: 'q-ch3-9-2',
      question: 'What fundamental physical law provides the scientific foundation for Kirchhoff’s Current Law?',
      options: [
        'Conservation of Energy',
        'Conservation of Electric Charge',
        'Newton’s Third Law of Motion',
        'Faraday’s Law of Electromagnetic Induction'
      ],
      correctOptionIndex: 1,
      explanation: 'KCL is a direct macroscopic manifestation of the Law of Conservation of Electric Charge and the continuity equation (∇ · J = -∂ρ/∂t).',
      hint: 'Think about what cannot be created or destroyed at a junction.'
    }
  ],
  challengeProblem: {
    statement: 'A circuit has 4 essential nodes (Nodes 1, 2, 3, and Ground Node 0). Node 1 is connected to Node 2 via a 4 Ω resistor, Node 2 to Node 3 via a 2 Ω resistor, Node 1 to Node 3 via an 8 Ω resistor, and Node 2 to Ground via a 10 Ω resistor. A 6.0 A current source injects current into Node 1. Write the complete 3×3 matrix system of independent nodal equations in standard conductances form [G][V] = [I].',
    solutionHint: 'At each node j, the diagonal term G_jj is the sum of conductances attached to node j. Off-diagonal terms G_jk are the negative sum of conductances connecting node j to k.',
    numericalAnswer: 'Matrix equation: [ (1/4 + 1/8), -1/4, -1/8; -1/4, (1/4 + 1/2 + 1/10), -1/2; -1/8, -1/2, (1/8 + 1/2) ] · [V1; V2; V3] = [6; 0; 0].'
  },
  masteryCheck: {
    prompt: 'Derive Kirchhoff’s Current Law from Maxwell’s continuity equation. Explain the supernode concept and when it must be used.',
    rubricCriteria: [
      'Starts from ∇ · J + ∂ρ/∂t = 0.',
      'Explains why ∂ρ/∂t = 0 in lumped circuit nodes.',
      'Applies Gauss’s divergence theorem to prove ∯ J · dA = 0.',
      'Defines a supernode as a closed boundary enclosing an ideal voltage source connected between two non-reference nodes, where the source current is unknown.'
    ]
  },
  bookReferences: [
    {
      bookId: 'fundamentals-electric-circuits',
      bookTitle: 'Fundamentals of Electric Circuits',
      author: 'Charles K. Alexander & Matthew N. O. Sadiku',
      chapter: 'Chapter 2: Elementary Circuit Laws',
      pageNumber: 37,
      sectionTitle: '2.4 Kirchhoff’s Laws (Kirchhoff’s Current Law)',
      quoteSnippet: 'Kirchhoff’s current law (KCL) states that the algebraic sum of currents entering a node (or a closed boundary) is zero.'
    }
  ],
  punjabiSummary: 'ਕਿਰਚੌਫ ਦਾ ਕਰੰਟ ਨਿਯਮ (KCL - Kirchhoff’s Current Law) ਚਾਰਜ ਦੀ ਸੁਰੱਖਿਆ (Conservation of Charge) ਦੇ ਸਿਧਾਂਤ ’ਤੇ ਅਧਾਰਿਤ ਹੈ।\nਨਿਯਮ:\nਕਿਸੇ ਵੀ ਨੋਡ (ਜੰਕਸ਼ਨ) ਵਿੱਚ ਆਉਣ ਵਾਲਾ ਕੁੱਲ ਕਰੰਟ ਉੱਥੋਂ ਬਾਹਰ ਜਾਣ ਵਾਲੇ ਕੁੱਲ ਕਰੰਟ ਦੇ ਬਿਲਕੁਲ ਬਰਾਬਰ ਹੁੰਦਾ ਹੈ:\n∑ I_in = ∑ I_out (ਜਾਂ ∑ I_k = 0)\nਮਤਲਬ: ਕਿਸੇ ਵੀ ਜੋੜ ’ਤੇ ਚਾਰਜ ਕਦੇ ਵੀ ਇਕੱਠਾ ਜਾਂ ਨਸ਼ਟ ਨਹੀਂ ਹੋ ਸਕਦਾ।\nਵਰਤੋਂ: GFCI/RCD ਝਟਕਾ-ਰੋਕੂ ਸਵਿੱਚਾਂ ਵਿੱਚ ਇਹ ਦੇਖਣ ਲਈ ਕਿ ਲਾਈਵ ਅਤੇ ਨਿਊਟਰਲ ਤਾਰ ਦਾ ਕਰੰਟ ਬਰਾਬਰ ਹੈ ਜਾਂ ਨਹੀਂ।'
};
