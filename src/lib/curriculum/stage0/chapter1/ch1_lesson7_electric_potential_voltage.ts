import { CurriculumLesson } from '../../types';

export const LESSON_7_ELECTRIC_POTENTIAL_VOLTAGE: CurriculumLesson = {
  id: 'ch1-electric-potential-voltage',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_1_INTRO',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 1: Nature of Electricity & Atomic Structure',
  title: 'Electric Potential and Voltage: Work per Unit Charge, Reference Nodes, and Potential Differences',
  shortDescription: 'Master the fundamental circuit quantity: electric potential V = W/q, potential differences (Voltage ΔV), circuit ground reference datums, and equipotential surfaces.',
  estimatedMinutes: 28,
  learningObjectives: [
    'Define electric potential V as potential energy per unit charge (V = U/q) with SI unit Volt (1 V = 1 J/C).',
    'Explain why "voltage at a single point" is physically meaningless without an explicit reference node (Ground / 0V).',
    'Relate electric field and voltage through the spatial gradient E = -∇V (in 1D: E = -dV/dx).',
    'Distinguish rigorously between electric potential energy (Joules), electric potential (Volts), potential difference (Voltage drop), and electromotive force (EMF).'
  ],
  prerequisites: ['ch1-electric-potential-energy'],
  whyItMatters: 'Voltage is the primary driving variable in all electronic design: every analog sensor signal, power supply rail, logic state (0V / 3.3V), and amplifier gain is expressed in Volts. Measuring voltage across a wrong reference point is the #1 cause of false debugging readings and oscilloscope ground-clip short circuits.',
  intuitionAnalogy: 'Think of electric potential like elevation (height above sea level in meters) in geography. Asking "What is the absolute height of this hill?" requires defining sea level (Ground = 0 m). Water does not flow because of absolute height; water flows because of a difference in height (slope / gradient) between two points. Similarly, electric charge does not flow because a node is at 1000 Volts; charge flows only when there is a potential difference (voltage drop) between two connected points.',
  microscopicPhysics: 'Electric potential V at a point in space is a scalar field defined as the work per unit positive charge required to bring a test charge from an arbitrary reference point (usually infinity or earth ground, where V = 0) to that coordinate: V = U / q. When an electric field \\vec{E} exists, the potential difference between point A and point B is the negative line integral of the field: V_B - V_A = -\\int_A^B \\vec{E} \\cdot d\\vec{\\ell}. Conversely, the electric field is the negative spatial gradient of potential: \\vec{E} = -\\nabla V. This means electric field vectors always point in the direction of the steepest decrease in potential, and mobile positive charges naturally accelerate from higher potential to lower potential (while negative electrons accelerate toward higher potential).',
  formalDefinition: 'Electric potential (symbol V) is the amount of work energy needed per unit of electric charge to move the charge from a reference point to a specific point in an electric field: V = W / q. The SI unit is the Volt (V), where 1 Volt = 1 Joule per Coulomb (1 V = 1 J/C).',
  coreTheory: 'Core Concepts of Voltage in Circuits:\n1. Potential Difference (Voltage): The difference in electric potential between two nodes A and B:\n   V_{AB} = V_A - V_B = -\\int_B^A \\vec{E} \\cdot d\\vec{\\ell}.\n   If V_A = 5.0 V and V_B = 1.7 V, then V_{AB} = +3.3 V.\n2. Ground (Reference Node): A chosen circuit node arbitrarily designated as 0.00 Volts. All node voltages (V_1, V_2, V_out) are measured relative to this reference.\n3. Electromotive Force (EMF): Non-electrostatic work per unit charge performed by a battery or generator to lift charges from a lower potential terminal to a higher potential terminal.\n4. Equipotential Surfaces: Geometric surfaces where potential V is constant everywhere. Electric field lines are always strictly perpendicular to equipotential lines, meaning zero work is done moving a charge along an equipotential path.\n5. Relationship with Electric Field: In 1D along distance x, E = - dV/dx. A rapid change in voltage across a microscopic distance (e.g. 1V across 10nm) creates a colossal electric field (10⁸ V/m).',
  mathematicalModel: [
    {
      id: 'eq-voltage-work-charge',
      name: 'Electric Potential Definition',
      latex: 'V = \\frac{W}{q} = \\frac{\\Delta U}{q}',
      plain: 'V = W / q = Delta_U / q',
      variables: [
        { symbol: 'V', meaning: 'Electric Potential', unit: 'Volts (V) [1 V = 1 J/C]' },
        { symbol: 'W', meaning: 'Work Performed / Energy Converted', unit: 'Joules (J)' },
        { symbol: 'q', meaning: 'Quantity of Charge', unit: 'Coulombs (C)' },
        { symbol: '\\Delta U', meaning: 'Change in Potential Energy', unit: 'Joules (J)' }
      ],
      workedSubstitution: 'W = 24.0 J, q = 2.0 C => V = 24.0 / 2.0 = 12.0 Volts',
      result: '12.0 V',
      calculatorFormulaId: 'potential_v_w_q'
    },
    {
      id: 'eq-potential-gradient-1d',
      name: 'Electric Field as Potential Gradient (1D)',
      latex: 'E = -\\frac{dV}{dx} \\approx -\\frac{\\Delta V}{\\Delta x}',
      plain: 'E = - dV/dx approx - Delta_V / Delta_x',
      variables: [
        { symbol: 'E', meaning: 'Electric Field Vector Along x-axis', unit: 'Volts per meter (V/m)' },
        { symbol: '\\Delta V', meaning: 'Potential Difference Between Two Points', unit: 'Volts (V)' },
        { symbol: '\\Delta x', meaning: 'Spatial Separation Distance', unit: 'Meters (m)' }
      ],
      workedSubstitution: 'Delta_V = (0.0 V - 3.3 V) = -3.3 V, Delta_x = 0.001 m (1 mm PCB gap) => E = -(-3.3 / 0.001) = +3300.0 V/m',
      result: '3300 V/m'
    }
  ],
  derivationSteps: [
    'Define mechanical work done by electric field moving test charge q from A to B: W_field = int_A^B F_e · dl = q · int_A^B E · dl.',
    'By work-energy theorem, potential energy change is Delta U = - W_field = - q · int_A^B E · dl.',
    'Divide by charge q to obtain potential energy per unit charge (potential difference): Delta V = Delta U / q = - int_A^B E · dl.',
    'In differential form, dV = - E · dl, which in Cartesian coordinates gives E = - grad V = - (i dV/dx + j dV/dy + k dV/dz).'
  ],
  assumptions: [
    'Conservative electrostatic field (curl of E = 0; negligible dynamic magnetic induction dB/dt in lumped circuit loops).',
    'Arbitrary ground datum assigned to 0.00 V.'
  ],
  workedExample: {
    problemStatement: 'In an industrial battery-powered programmable logic controller (PLC), three test points TP1, TP2, and TP3 are measured with a digital multimeter relative to chassis ground (GND = 0.00 V):\n- V_TP1 = +24.00 V\n- V_TP2 = +5.00 V\n- V_TP3 = -12.00 V\nCalculate: (a) The potential difference V_12 between TP1 and TP2, (b) The potential difference V_23 between TP2 and TP3, and (c) The work required to move a charge of q = +3.50 mC from TP3 to TP1.',
    givenValues: {
      'V_TP1': '+24.00 V',
      'V_TP2': '+5.00 V',
      'V_TP3': '-12.00 V',
      'Charge q': '+3.50 x 10^-3 C (3.50 mC)'
    },
    stepByStepSolution: [
      'Step 1: Calculate V_12 = V_TP1 - V_TP2 = 24.00 V - 5.00 V = +19.00 Volts.',
      'Step 2: Calculate V_23 = V_TP2 - V_TP3 = 5.00 V - (-12.00 V) = 5.00 + 12.00 = +17.00 Volts.',
      'Step 3: Calculate total potential difference between TP3 and TP1: V_31 = V_TP1 - V_TP3 = 24.00 V - (-12.00 V) = +36.00 Volts.',
      'Step 4: Calculate external work required to move charge from TP3 to TP1: W = q * (V_TP1 - V_TP3) = (3.50 x 10^-3 C) * (36.00 V) = 0.126 Joules (126.0 mJ).'
    ],
    finalAnswer: 'V_12 = +19.00 V; V_23 = +17.00 V; Work W = 0.126 Joules (126 mJ)'
  },
  circuitDiagram: {
    title: 'Node Potentials Relative to Reference Ground (0V)',
    circuitId: 'ch1-node-potentials',
    type: 'SCHEMATIC',
    asciiDiagram: `  +24V Supply Rail ---------[ Node A: V_A = +24.0 V ]
                                    |
                                  [ R1 = 16k ]  --> Voltage Drop: V_R1 = 24V - 8V = 16.0V
                                    |
                            [ Node B: V_B = +8.0 V ]
                                    |
                                  [ R2 = 8k ]   --> Voltage Drop: V_R2 = 8V - 0V = 8.0V
                                    |
  Ground Reference Datum --+-[ Node C: V_C = 0.0 V (GND) ]
                           |
                          ===
  
  VOLTAGE IS RELATIVE:
  - V_A relative to GND = +24.0 V
  - V_B relative to GND = +8.0 V
  - V_AB (between A and B) = +16.0 V (Red probe on A, Black probe on B)
  - V_BA (between B and A) = -16.0 V (Red probe on B, Black probe on A)`,
    diagramExplanation: {
      whatItRepresents: 'Resistor voltage divider illustrating node potentials relative to ground vs differential branch voltages.',
      keyParts: ['24V Power rail node', 'Intermediate divider node', 'Ground datum (0V)', 'Resistor elements'],
      signalRelationships: 'The sum of branch voltage drops equals the total supply voltage (Kirchhoff’s Voltage Law).',
      whatToNotice: 'Swapping DMM multimeter probes inverts the measured voltage sign (+16V becomes -16V).',
      commonMistake: 'Connecting an oscilloscope ground clip (which is earth-grounded) to an intermediate circuit node like Node B, causing a destructive short circuit.'
    }
  },
  visuals: [
    {
      id: "ch1-electric-potential-voltage-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Voltage is measured, not guessed",
      caption: "A digital multimeter in volts mode reports the potential difference between its two probes. Every voltage in this course is exactly this: a comparison between two points, never a property of a single point.",
      photo: {
        src: "/photos/ch1-l07-multimeter.jpg",
        alt: "Voltage is measured, not guessed",
        fileName: "SE MM2003 Digital Multimeter VoltandAmp.jpg",
        credit: "Emspangler at English Wikiversity",
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:SE_MM2003_Digital_Multimeter_VoltandAmp.jpg",
      },
    },
    {
      id: "ch1-electric-potential-voltage-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Node voltages as a staircase",
      caption: "In the divider in this lesson's schematic below, each resistor is a step down: 24 V at the top, 8 V after R1, 0 V at ground. A node's voltage is simply its height on this staircase, measured from the ground step you choose as zero.",
      diagramId: "ch1-d-voltage-staircase",
    },
    {
      id: "ch1-electric-potential-voltage-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "How a voltmeter takes its reading",
      caption: "Clip the probes across a component and the meter reports the potential difference between those two points. Swap red and black and only the sign changes — the size of the step between the points is the same.",
      diagramId: "ch1-p-voltmeter",
    },
    {
      id: "ch1-electric-potential-voltage-v5",
      kind: "DIAGRAM",
      placement: "MECHANISM",
      title: "Every node, measured against ground",
      caption: "The headline schematic of this lesson: a 24 V rail feeding R1 (16 kΩ) and R2 (8 kΩ) in series. Node A sits at +24.0 V, node B at +8.0 V and node C is the ground datum itself — so the drop across R1 is the difference, 24.0 − 8.0 = 16.0 V, and swapping the meter probes between A and B flips the sign.",
      primary: true,
      diagramId: "ch1-d-node-potentials",
    },
    {
      id: "ch1-electric-potential-voltage-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Probing a real circuit",
      caption: "Here a meter measures the voltage in a small working circuit built around a battery and a diode — probes on two points, reading their difference, exactly as in the diagram above. This humble two-probe measurement is the most-used act in all of electronics troubleshooting.",
      photo: {
        src: "/photos/ch1-l07-measuring-circuit.jpg",
        alt: "Probing a real circuit",
        fileName: "Biasing battery diode vom 1000.jpg",
        credit: "Cyril Mechkov -- Circuit-fantasist",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Biasing_battery_diode_vom_1000.jpg",
      },
    }
  ],
  practicalInterpretation: [
    'Oscilloscope Grounding Hazard: Standard oscilloscope probe ground leads are internally bonded to mains Earth ground. Attaching the ground lead to any node other than circuit 0V creates a direct dead short through the mains ground wire, destroying the circuit trace and oscilloscope probe.',
    'Differential Voltage Measurement: To measure floating voltages across high-side MOSFETs (e.g. in an H-bridge motor driver), a dedicated isolated differential probe must be used.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Insert the black DMM probe into the COM (Ground) jack and the red probe into the V/Ω jack.',
      'Connect the black probe clip firmly to the system circuit Ground (0V reference).',
      'Touch the red probe tip to the node of interest to measure absolute node potential V_node.',
      'To measure differential voltage across a component, place the black probe on one terminal and red probe on the other terminal.'
    ],
    expectedReading: 'Positive or negative DC voltage corresponding exactly to potential difference between probe tips.',
    safetyPrecautions: ['Ensure meter is set to DC Volts and not DC Amps before probing across power rails to prevent blowing the meter fuse.']
  },
  commonMisconceptions: [
    {
      misconception: 'A bird sitting on a 50,000-volt high-voltage transmission wire gets electrocuted because 50,000 Volts is deadly.',
      scientificReality: 'The bird’s two feet rest on the exact same conductor with virtually zero distance and zero resistance between them, so the potential difference (ΔV = V_foot1 - V_foot2) is practically 0.000 Volts. Without a potential difference, no current flows through the bird.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Analog sensor readings jump erratically or drift whenever an adjacent motor or relay turns ON',
      probableCause: 'Ground loop / Common impedance coupling: motor return current flows through shared high-resistance ground trace, creating an unexpected voltage drop ΔV = I_motor * R_gnd that offsets the sensor reference',
      diagnosticCheck: 'Measure AC/DC voltage drop between sensor ground pin and ADC microcontroller ground pin with DMM or scope',
      remedy: 'Implement a "Star Ground" layout topology or dedicate a solid unbroken ground plane layer on the PCB'
    }
  ],
  hardwareApplication: 'Ground plane layout in multilayer PCBs, star grounding in audio/instrumentation amplifiers, and differential signaling (USB, HDMI, CAN bus).',
  practiceQuestions: [
    {
      id: 'q-ch1-7',
      question: 'A digital multimeter measures V_X = +15.0 V and V_Y = +3.0 V relative to circuit ground. If the RED probe is placed on Node Y and the BLACK probe is placed on Node X, what reading will appear on the DMM display?',
      options: [
        '+18.0 V',
        '+12.0 V',
        '-12.0 V',
        '-15.0 V'
      ],
      correctOptionIndex: 2,
      explanation: 'The DMM measures (V_red - V_black) = (V_Y - V_X) = +3.0 V - (+15.0 V) = -12.0 Volts.',
      hint: 'The DMM display always shows V_Red - V_Black.',
      punjabiExplanation: 'ਮਲਟੀਮੀਟਰ ਹਮੇਸ਼ਾ ਲਾਲ ਤਾਰ ਅਤੇ ਕਾਲੀ ਤਾਰ ਵਿਚਕਾਰਲਾ ਫਰਕ ($V_{Red} - V_{Black}$) ਦਿਖਾਉਂਦਾ ਹੈ। ਇਸ ਲਈ $V_Y - V_X = 3.0\\text{ V} - 15.0\\text{ V} = -12.0\\text{ Volts}$ ਪੜ੍ਹਤ ਆਵੇਗੀ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain why voltage is always an inherently relative quantity between two points, and explain the physical meaning of 1 Volt in terms of fundamental mechanical units (Joules and Coulombs).',
    rubricCriteria: [
      'States that 1 Volt is defined as 1 Joule of electrical energy or work per 1 Coulomb of charge (1 V = 1 J/C).',
      'Explains that electrostatic force depends on spatial gradient of potential (E = -dV/dx), meaning a single absolute potential has no physical consequence without a second reference point.',
      'Explains the purpose of defining a reference Ground (0V datum) in circuit engineering.'
    ]
  },
  bookReferences: [
    {
      bookId: 'art-of-electronics',
      bookTitle: 'The Art of Electronics (3rd Edition)',
      author: 'Horowitz & Hill',
      chapter: 'Chapter 1: Foundations',
      pageNumber: 2,
      sectionTitle: '1.2.1 Voltage and Ground'
    }
  ],
  punjabiSummary: 'ਇਲੈਕਟ੍ਰਿਕ ਪੋਟੈਂਸ਼ੀਅਲ (Electric Potential) ਅਤੇ ਵੋਲਟੇਜ (Voltage) ਪ੍ਰਤੀ ਯੂਨਿਟ ਚਾਰਜ ਦੁਆਰਾ ਕੀਤੀ ਗਈ ਊਰਜਾ ਜਾਂ ਕੰਮ ਨੂੰ ਦਰਸਾਉਂਦਾ ਹੈ ($1\\text{ Volt} = 1\\text{ Joule per Coulomb}$)। ਵੋਲਟੇਜ ਹਮੇਸ਼ਾ ਦੋ ਬਿੰਦੂਆਂ ਵਿਚਕਾਰਲਾ ਸੰਭਾਵੀ ਫਰਕ (Potential Difference) ਹੁੰਦਾ ਹੈ। ਬਿਨਾਂ ਗਰਾਊਂਡ (0V) ਰੈਫਰੈਂਸ ਦੇ ਕਿਸੇ ਇੱਕ ਬਿੰਦੂ ਦੀ ਵੋਲਟੇਜ ਦਾ ਕੋਈ ਭੌਤਿਕ ਅਰਥ ਨਹੀਂ ਹੁੰਦਾ।'
};
