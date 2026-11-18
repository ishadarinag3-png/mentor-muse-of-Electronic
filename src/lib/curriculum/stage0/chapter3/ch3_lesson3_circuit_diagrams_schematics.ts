import { CurriculumLesson } from '../../types';

export const ch3_lesson3_circuit_diagrams_schematics: CurriculumLesson = {
  id: 'ch3_l3_circuit_diagrams_schematics',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 3: Circuit Diagrams and Schematics',
  shortDescription: 'Master the universal visual language of electrical engineering: standard schematic symbols (IEEE/IEC), junction conventions, polarity references, ground symbols, net labels, and translating physical breadboards to formal schematics.',
  estimatedMinutes: 25,
  learningObjectives: [
    'Recognize and draw standard IEEE/ANSI and IEC schematic symbols for sources, passive elements, semiconductors, and grounds.',
    'Understand the strict junction dot rule (connected vs non-connected crossing wires).',
    'Differentiate between Earth Ground, Chassis Ground, and Signal Reference Ground symbols.',
    'Interpret reference designators (R1, C1, U1, Q1), net labels, and bus notation.',
    'Translate a physical solderless breadboard wiring layout into a clean, readable professional schematic.'
  ],
  prerequisites: ['ch3_l1_what_is_a_circuit', 'ch3_l2_nodes_branches_loops'],
  whyItMatters: 'Schematic diagrams are the blueprint of electrical systems. A misread symbol, misplaced junction dot, or swapped polarity marking leads to destroyed silicon, non-functional PCBs, and dangerous short circuits.',
  intuitionAnalogy: 'A schematic is like an architectural floor plan: it does not show the exact color or physical length of the wiring in the wall; instead, it shows the logical functional connections between doors, rooms, and switches. Similarly, a schematic shows electrical relationships, not the physical placement of parts on a table.',
  microscopicPhysics: 'Under the lumped circuit model, an ideal wire has zero impedance, meaning all physical coordinates along that line exist at the identical electrostatic potential. The schematic representation therefore completely abstracts away spatial geometry (physical length, bends, turns) in favor of pure topological connectivity.',
  formalDefinition: 'A schematic diagram is a standardized graphical representation of an electrical or electronic circuit utilizing standardized symbolic glyphs to convey functional interconnection, component values, reference designators, and pinouts independent of physical physical packaging.',
  coreTheory: 'Key rules of professional schematic drafting and interpretation:\n1. Flow Direction: Signals conventionally flow from Left to Right (Inputs on left, Outputs on right); Power flows from Top to Bottom (Positive rails at top, Ground/Negative rails at bottom).\n2. Junction Dot Convention: A solid dot at a T-junction or cross-junction indicates an electrical connection. Crossing lines WITHOUT a dot represent insulated crossing wires with zero electrical connection.\n3. Four-Way Junction Rule: In modern IEEE standards, 4-way cross junctions with a dot are strongly discouraged because photocopy or scanning dust can cause connection ambiguity; use two offset T-junctions instead.\n4. Ground Symbols: Earth Ground (protective earth: a vertical line terminating in three horizontal bars of decreasing width, per IEC), Chassis Ground (diagonal rake/fork for metal enclosure), and Signal/Digital Ground (solid filled triangle or open inverted triangle for PCB 0V return).\n5. Polarity Markings: Explicit (+) and (-) signs or arrow heads define reference directions for voltages and currents.',
  mathematicalModel: [
    {
      id: 'eq-ch3-3-schematic-ref',
      name: 'Passive Reference Direction Consistency',
      latex: 'V_{jk} = V_j - V_k \\quad \\text{where current } I_{jk} \\text{ enters terminal } j',
      plain: 'V_jk = V_j - V_k with I_jk entering terminal j',
      variables: [
        { symbol: 'V_jk', meaning: 'Voltage Drop from Node j to Node k', unit: 'Volts (V)' },
        { symbol: 'I_jk', meaning: 'Current flowing from Node j to Node k', unit: 'Amperes (A)' },
        { symbol: 'V_j', meaning: 'Electric Potential at Node j', unit: 'Volts (V)' },
        { symbol: 'V_k', meaning: 'Electric Potential at Node k', unit: 'Volts (V)' }
      ],
      workedSubstitution: 'If Node 1 = 12V and Node 2 = 5V: V_12 = 12V - 5V = +7.0V with current I_12 flowing 1 -> 2',
      result: '+7.0 Volts'
    }
  ],
  derivationSteps: [
    'Define node voltages relative to a chosen reference node labeled Ground (Node 0, V_0 = 0V).',
    'Assign reference current arrows through each branch pointing in the assumed direction of positive charge flow.',
    'Assign corresponding reference voltage polarities such that the (+) terminal corresponds to the arrow tail (Passive Sign Convention).',
    'If the resulting solved current I is negative, the true physical current simply flows opposite to the assigned arrow.'
  ],
  assumptions: [
    'Components operate within linear lumped-parameter regime.',
    'Interconnecting lines represent ideal zero-resistance lossless conductors.'
  ],
  workedExample: {
    problemStatement: 'A student builds a circuit on a solderless breadboard consisting of a 9V battery, an SPST slide switch, a 330 Ω current-limiting resistor, and a red LED. (a) Draw the ASCII schematic diagram with proper reference designators, polarities, and ground reference. (b) Explain how the LED anode and cathode terminals must be oriented. (c) Identify which node serves as the 0V reference.',
    givenValues: {
      'Source (BT1)': '9.0 V DC Battery',
      'Switch (SW1)': 'SPST Slide Switch',
      'Resistor (R1)': '330 Ω (1/4 W)',
      'LED (D1)': 'Red LED (V_f ≈ 2.0V, I_f ≈ 20 mA)'
    },
    stepByStepSolution: [
      'Step 1: Place positive DC voltage rail (+9V) at top-left. Label battery BT1 with (+) at top and (-) at bottom.',
      'Step 2: Place series switch SW1 in the high-side supply rail following BT1(+).',
      'Step 3: Connect current-limiting resistor R1 downstream of SW1 to drop excess voltage (9V - 2V = 7V).',
      'Step 4: Connect LED D1 with its Anode (triangle base) connected to R1 and Cathode (flat line bar) connected to the return rail.',
      'Step 5: Connect BT1(-) to the bottom return rail and attach the Signal Ground symbol (0V reference).'
    ],
    finalAnswer: 'Schematic drafted with BT1 -> SW1 -> R1 -> D1(Anode to Cathode) -> GND (0V)'
  },
  circuitDiagram: {
    title: 'Standard Electronic Schematic with Key Reference Symbols',
    circuitId: 'ch3-standard-symbols-guide',
    type: 'SCHEMATIC',
    asciiDiagram: `      [ +9V DC Rail: Node 1 ]
               |
             +---+
             | + |  BT1 (9V Battery)
             |   |  Long line = (+), Short line = (-)
             | - |
             +---+
               |
             \\   SW1 (SPST Switch - Open Position)
              \\
               |
         [ Node 2: Switched Power ]
               |
             +---+
             |   |  R1 (330 Ω Current Limiter)
             |   |  (IEEE Zigzag or IEC Rectangle)
             +---+
               |
         [ Node 3: Anode ]
               |
              ---   D1 (Light Emitting Diode)
              \\ /   Anode (+) -> Cathode (-)
             --+--  Photons Emitted: ~ ~>
               |
               |
         [ Node 0: Reference Ground ]
               +-----------------------------+
               |                             |
             ----- (Signal Ground)         ----- (Chassis Ground)
              ---                           ///`,
    schematicNodes: [
      'Node 1: Raw Unswitched Battery (+) Terminal (+9.0V)',
      'Node 2: Switched Positive Rail',
      'Node 3: LED Anode Terminal (+2.0V relative to ground when active)',
      'Node 0: Common 0V Signal Reference Ground'
    ],
    diagramExplanation: {
      whatItRepresents: 'Standard schematic illustrating battery cell glyphs, switch contacts, resistor symbols, LED semiconductor diodes, and distinct ground types.',
      keyParts: ['Battery Cell BT1', 'Switch Contacts SW1', 'Resistor R1', 'Diode Anode/Cathode D1', 'Signal Ground vs Chassis Ground'],
      signalRelationships: 'Closing SW1 establishes Node 2 at +9V, driving current through R1 and forward-biasing D1 into conduction.',
      whatToNotice: 'The LED diode symbol points in the direction of conventional current flow (triangle base is positive Anode, line is negative Cathode).',
      commonMistake: 'Reversing LED polarity in the schematic (connecting Cathode to +9V rail), which prevents current flow.'
    }
  },
  visuals: [
    {
      id: "ch3-l03-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Schematics in the wild: an electrical installation drawing",
      caption: "Before a single wire is run, the installation exists as drawings like this one — standard symbols placed on a plan so any trained reader can rebuild the design. This lesson teaches you to read and write that shared language.",
      photo: {
        src: "/photos/ch3-l03-electrical-design.jpg",
        alt: "Schematics in the wild: an electrical installation drawing",
        fileName: "Otapete Ilesha Methodist Church Nigeria Designed by Michael Olutusen Onafowokan Ground Floor Plan Electrical Installation Design 004.jpg",
        credit: "Onafowokan Michael Olutusen",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Otapete_Ilesha_Methodist_Church_Nigeria_Designed_by_Michael_Olutusen_Onafowokan_Ground_Floor_Plan_Electrical_Installation_Design_004.jpg",
      },
    },
    {
      id: "ch3-l03-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The symbol alphabet",
      caption: "Nine symbols cover most of this course: battery, resistor, capacitor, switch, ground, lamp, diode, ammeter and voltmeter. The two meter symbols are twins — the letter inside is the only difference, because their placement (series versus parallel) does the rest.",
      primary: true,
      diagramId: "ch3-d-symbol-gallery",
    },
    {
      id: "ch3-l03-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "From bench to paper",
      caption: "Translation is mechanical: identify each physical part, replace it with its symbol, and keep the connections identical. If two points are joined by wire on the bench, they are joined on paper — the schematic is the circuit with the clutter removed.",
      diagramId: "ch3-p-bench-to-paper",
    },
    {
      id: "ch3-l03-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Reading schematics at work",
      caption: "Repair technicians navigate boards with the schematic as their map: it names every node and component so a measurement can be compared against the design. Fluency in this diagram language is what turns guessing into diagnosis.",
      photo: {
        src: "/photos/ch3-l03-navy-repair.jpg",
        alt: "Reading schematics at work",
        fileName: "US Navy 070129-N-3038W-073 Electronics Technician 3rd Class Christopher Ralph makes repairs with a soldering iron on a circuit board in the micro-miniature electronics repair shop.jpg",
        credit: "U.S. Navy photo by Mass Communication Specialist Seaman John Wagner",
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:US_Navy_070129-N-3038W-073_Electronics_Technician_3rd_Class_Christopher_Ralph_makes_repairs_with_a_soldering_iron_on_a_circuit_board_in_the_micro-miniature_electronics_repair_shop.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Reference Designator Standards (IEEE 315 / ASME Y14.44): Resistors are R, Capacitors are C, Inductors are L, Diodes are D, Transistors are Q, Integrated Circuits are U or IC, Switches are SW or S, Fuses are F, Connectors are J or P.',
    'Net Labels in Complex Multi-Sheet Schematics: Instead of drawing long tangled wires across 10 pages, CAD tools use named Net Labels (e.g. "SPI_MISO", "+3V3_MCU"). Any two wires with the identical net name are automatically connected electrically in the netlist.'
  ],
  realWorldNonIdeal: [
    'Breadboard contact strips have ~0.1 Ω contact resistance and ~2 pF parasitic capacitance between adjacent tie rows, which can distort high-frequency digital clock signals that look clean on paper schematics.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Before powering a newly wired breadboard, use DMM Continuity / Beeper mode.',
      'Touch one probe to the power rail (+9V) and the other to Ground (0V): verify NO beep (confirms no dead power-to-ground short circuit).',
      'Touch probes from battery (+) to the switch input pin: verify loud beep (0.0 Ω continuity).',
      'Touch probes across the switch terminals: verify beep when switch is ON, and silence when switch is OFF.',
      'Apply power and measure DC voltage at each node relative to the 0V ground reference pin.'
    ],
    expectedReading: 'Beep on closed connections; no beep on open connections or power-to-ground rails.',
    safetyPrecautions: ['ALWAYS perform continuity checks with the circuit completely UNPOWERED.']
  },
  commonMisconceptions: [
    {
      misconception: 'If two lines cross on a schematic, they are always electrically connected.',
      scientificReality: 'In modern schematics, lines that cross without a solid junction dot do NOT connect; they represent wires crossing over each other without touching.'
    },
    {
      misconception: 'The Earth ground symbol and Chassis ground symbol mean the exact same thing on a PCB.',
      scientificReality: 'Signal Ground (0V reference on PCB), Chassis Ground (metal enclosure for shielding), and Earth Ground (physical earth safety rod) are distinct potentials that are often isolated or connected at only a single star point.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'LED does not light when switch is closed on a freshly assembled breadboard',
      probableCause: 'LED installed backwards (Cathode connected to positive rail) or resistor connected across wrong breadboard tie strip',
      diagnosticCheck: 'Use DMM in Diode Test mode: Red probe on Anode, Black on Cathode (good LED glows faintly and reads ~1.8V to 2.2V).',
      remedy: 'Rotate LED 180 degrees so the longer lead (Anode) connects to the positive resistor rail.'
    },
    {
      symptom: 'Schematic netlist exports disconnected nets despite lines appearing to touch in CAD software',
      probableCause: 'Wire endpoint missed component pin connection snap point by a sub-millimeter grid increment',
      diagnosticCheck: 'Run CAD Electrical Rules Check (ERC); look for "Unconnected Pin" or "Single Node Net" warnings.',
      remedy: 'Snap wire end directly onto component pin terminal until junction diamond or snap marker confirms connection.'
    }
  ],
  hardwareApplication: 'EDA tools (KiCad, Altium Designer, OrCAD), electronic hardware repair manuals, assembly diagrams, and manufacturing BOMs.',
  practiceQuestions: [
    {
      id: 'q-ch3-3-1',
      question: 'On a standard electronic schematic, what does a solid filled dot at the intersection of two crossing wire lines indicate?',
      options: [
        'A test point for multimeter probes',
        'An electrical connection (junction) joining the two conductors together',
        'A ceramic capacitor placed between the lines',
        'An insulated crossing with zero electrical contact'
      ],
      correctOptionIndex: 1,
      explanation: 'A solid dot at an intersection confirms a deliberate electrical junction between the conductors. Lines crossing with NO dot are insulated crossing paths.',
      hint: 'Recall the junction dot convention.'
    },
    {
      id: 'q-ch3-3-2',
      question: 'What is the standard reference designator letter prefix for a transistor according to IEEE / ASME standards?',
      options: [
        'T',
        'Q',
        'TR',
        'X'
      ],
      correctOptionIndex: 1,
      explanation: 'According to ASME Y14.44 / IEEE standards, transistors (BJTs, MOSFETs) are designated by the letter "Q" (e.g. Q1, Q2). "T" is reserved for transformers.',
      hint: 'Think of Q1, Q2 in schematic diagrams.'
    }
  ],
  challengeProblem: {
    statement: 'You are inspecting a schematic containing a 4-pin connector J1, a decoupling capacitor C1 (0.1 µF), and an IC U1. Pin 1 of J1 is labeled "+5V", Pin 4 is labeled "GND". Explain the proper schematic placement and routing of C1 relative to J1 and U1 for effective high-frequency noise decoupling.',
    solutionHint: 'Decoupling capacitors must be placed physically close to the power pin of the IC (between VDD and GND pins) to minimize loop inductance.',
    numericalAnswer: 'C1 must be connected directly between IC U1 power pin and GND pin, shown adjacent to U1 on the schematic.'
  },
  masteryCheck: {
    prompt: 'Describe the core principles of the "Signal Flow Left-to-Right, Power Top-to-Bottom" schematic drafting rule and explain how it prevents engineering errors.',
    rubricCriteria: [
      'Explains that input signals entering from the left and propagating to the right enables immediate comprehension of signal processing chains.',
      'Explains that placing positive voltages at the top and grounds at the bottom makes voltage gradients and current directions instantly intuitive.',
      'Identifies how consistent schematic flow reduces wiring errors during PCB layout and troubleshooting.'
    ]
  },
  bookReferences: [
    {
      bookId: 'practical-electronics-inventors',
      bookTitle: 'Practical Electronics for Inventors',
      author: 'Paul Scherz & Simon Monk',
      chapter: 'Chapter 7: Hands-on Electronics',
      pageNumber: 521,
      sectionTitle: '7.2 Reading and Drawing Schematics',
      quoteSnippet: 'A schematic is an electrical map. It shows all the components and how they are wired together using standard symbols.'
    }
  ],
  punjabiSummary: 'ਇੱਕ ਸਕੀਮੈਟਿਕ ਡਾਇਗਰਾਮ (Schematic Diagram) ਇਲੈਕਟ੍ਰਾਨਿਕ ਸਰਕਟ ਦਾ ਨਕਸ਼ਾ ਹੁੰਦਾ ਹੈ। ਇਸ ਵਿੱਚ ਹਰ ਪੁਰਜ਼ੇ ਲਈ ਅੰਤਰਰਾਸ਼ਟਰੀ ਚਿੰਨ੍ਹ (Symbols) ਵਰਤੇ ਜਾਂਦੇ ਹਨ (ਜਿਵੇਂ ਰਜਿਸਟਰ ਲਈ R, ਕਪੈਸਿਟਰ ਲਈ C, ਟਰਾਂਜਿਸਟਰ ਲਈ Q)।\nਨਿਯਮ:\n1. ਸਿਗਨਲ ਖੱਬੇ ਤੋਂ ਸੱਜੇ (Left to Right) ਅਤੇ ਪਾਵਰ ਉੱਪਰ ਤੋਂ ਹੇਠਾਂ (Top to Bottom) ਦਿਖਾਈ ਜਾਂਦੀ ਹੈ।\n2. ਜਿੱਥੇ ਦੋ ਤਾਰਾਂ ਆਪਸ ਵਿੱਚ ਜੁੜਦੀਆਂ ਹਨ, ਉੱਥੇ ਇੱਕ ਗੂੜ੍ਹਾ ਬਿੰਦੂ (Junction Dot) ਲਗਾਇਆ ਜਾਂਦਾ ਹੈ। ਬਿਨਾਂ ਬਿੰਦੂ ਤੋਂ ਲੰਘਦੀਆਂ ਤਾਰਾਂ ਆਪਸ ਵਿੱਚ ਨਹੀਂ ਜੁੜੀਆਂ ਹੁੰਦੀਆਂ।'
};
