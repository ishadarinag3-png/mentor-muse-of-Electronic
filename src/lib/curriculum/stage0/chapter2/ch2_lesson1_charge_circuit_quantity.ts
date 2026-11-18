import { CurriculumLesson } from '../../types';

export const LESSON_1_CHARGE_CIRCUIT_QUANTITY: CurriculumLesson = {
  id: 'ch2-charge-circuit-quantity',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Electric Charge as a Circuit Quantity: Quantization, Conservation, and Accumulation',
  shortDescription: 'Master electric charge in circuit theory: elementary charge e, Coulombs, quantization Q = n·e, conservation laws, charge transfer, and electrostatic accumulation.',
  estimatedMinutes: 26,
  learningObjectives: [
    'Define electric charge Q as a fundamental circuit quantity measured in Coulombs (C) and explain elementary charge e = 1.602 × 10⁻¹⁹ C.',
    'Apply charge quantization Q = n·e to calculate the number of elementary carriers in macroscopic charges and currents.',
    'State the Law of Conservation of Charge and explain why electric charge is neither created nor destroyed in electronic circuits.',
    'Differentiate charge transport in metallic conductors (free electrons) from insulators (bound localized charges) and capacitors (charge accumulation).'
  ],
  prerequisites: ['ch1-what-is-electricity', 'ch1-electric-charge'],
  whyItMatters: 'Every circuit quantity—voltage, current, power, capacitance, and electromagnetic radiation—derives directly from the presence, separation, or movement of electric charges. Understanding charge quantization and conservation is essential for understanding battery capacity, ESD protection, and gate charge in power MOSFETs.',
  intuitionAnalogy: 'Think of electric charge like discrete water molecules in a hydraulic system. You can never have half a molecule; charge only exists in discrete indivisible packets of elementary charge e. When a battery pumps charge through a circuit, it does not manufacture new charges—it acts like a circulation pump pushing existing charges through a closed loop of pipes. If charge enters one node of a component, an equal amount must immediately exit the other terminal unless stored electrostatically on a capacitor plate.',
  microscopicPhysics: 'Charge is an intrinsic quantum mechanical property of matter. Protons possess positive charge (+e = +1.602176634 × 10⁻¹⁹ C) and reside in the nucleus, while electrons possess negative charge (-e = -1.602176634 × 10⁻¹⁹ C) orbiting in quantum shells. Matter is normally electrically neutral because the number of protons equals the number of electrons. In circuit conductors (such as copper), outer valence electrons delocalize into a conductive Fermi sea. Charging a physical object or circuit node requires transferring electrons: removing N electrons leaves a net positive charge Q = +N·e, while adding N electrons creates a net negative charge Q = -N·e. In an isolated system, the algebraic sum of all electric charges is strictly conserved: dQ_total/dt = 0.',
  formalDefinition: 'Electric charge (symbol Q or q) is the fundamental physical property of matter that causes it to experience an electromagnetic force. In circuit theory, charge represents the time-integral of electric current: Q(t) = \\int_{0}^{t} i(\\tau) d\\tau + Q_0, measured in Coulombs (1 C = 1 A·s).',
  coreTheory: 'Key Principles of Electric Charge in Circuits:\n1. Charge Quantization:\n   Q = n \\cdot e, \\quad e = 1.602176634 \\times 10^{-19} \\text{ C}\n   where n is an integer representing the net deficit or surplus of elementary charges.\n2. One Coulomb in Practical Terms:\n   One Coulomb (1 C) represents the combined charge of approximately 6.2415 × 10¹⁸ electrons:\n   1 \\text{ C} = \\frac{1}{1.602176634 \\times 10^{-19}} \\approx 6.2415 \\times 10^{18} \\text{ electrons}\n3. Charge Conservation:\n   In every circuit node, component, or closed system, charge is conserved. At any circuit node, the rate of charge accumulation equals the net inflow minus outflow: \\frac{dQ_{\\text{node}}}{dt} = \\sum I_{\\text{in}} - \\sum I_{\\text{out}}.\n4. Charge Accumulation in Capacitors:\n   A capacitor stores separated charge: Q = C \\cdot V. When a current I flows into a capacitor for time t, accumulated charge is Q = I \\cdot t.\n5. Battery Ampere-Hour (Ah) Capacity:\n   Battery capacity rated in Ampere-hours (Ah) is a direct measure of total stored charge:\n   1 \\text{ A}\\cdot\\text{h} = (1 \\text{ A}) \\times (3600 \\text{ s}) = 3600 \\text{ Coulombs}\n   A 2500 mAh (2.5 Ah) smartphone battery holds Q = 2.5 × 3600 = 9000 Coulombs of movable chemical charge.',
  mathematicalModel: [
    {
      id: 'eq-charge-quantization',
      name: 'Charge Quantization Formula',
      latex: 'Q = n \\cdot e',
      plain: 'Q = n * e',
      variables: [
        { symbol: 'Q', meaning: 'Net Electric Charge', unit: 'Coulombs (C)' },
        { symbol: 'n', meaning: 'Number of Elementary Charges (Surplus or Deficit)', unit: 'Dimensionless (Integer)' },
        { symbol: 'e', meaning: 'Elementary Charge Constant (1.602176634 × 10⁻¹⁹)', unit: 'Coulombs (C)' }
      ],
      workedSubstitution: 'n = 5.0 x 10^15 electrons deficit => Q = (5.0 x 10^15) * (1.602 x 10^-19 C) = +8.01 x 10^-4 C (+0.801 mC)',
      result: '+0.801 mC',
      calculatorFormulaId: 'charge_quantization'
    },
    {
      id: 'eq-charge-time-integral',
      name: 'Charge as Time Integral of Current',
      latex: 'Q = \\int_{t_1}^{t_2} i(t) \\, dt = I_{\\text{avg}} \\cdot \\Delta t',
      plain: 'Q = I_avg * delta_t',
      variables: [
        { symbol: 'Q', meaning: 'Total Transferred Charge', unit: 'Coulombs (C)' },
        { symbol: 'i(t)', meaning: 'Instantaneous Electric Current', unit: 'Amperes (A)' },
        { symbol: 'I_{\\text{avg}}', meaning: 'Average Electric Current', unit: 'Amperes (A)' },
        { symbol: '\\Delta t', meaning: 'Time Duration', unit: 'Seconds (s)' }
      ],
      workedSubstitution: 'I = 2.0 A, delta_t = 15 s => Q = 2.0 A * 15 s = 30.0 Coulombs',
      result: '30.0 C'
    }
  ],
  derivationSteps: [
    'Robert Millikan’s oil drop experiment (1909) proved that charge on oil droplets always occurs in integer multiples of a fundamental unit e.',
    'In circuit analysis, scalar current is defined as the time derivative of charge: i(t) = dq/dt.',
    'Integrating both sides across time interval [t1, t2] yields net charge transferred: Q = int_{t1}^{t2} i(t) dt.',
    'For steady DC current where I is constant, integration simplifies directly to Q = I · t.'
  ],
  assumptions: [
    'Macroscopic continuum approximation valid when electron numbers n >> 10⁶.',
    'Relativistic charge invariance applies (elementary charge e is invariant regardless of velocity).'
  ],
  workedExample: {
    problemStatement: 'A lithium-ion battery in a wireless IoT sensor has a rated capacity of 1200 mAh (1.20 Ah). The sensor draws a continuous average sleep current of I = 35.0 μA.\n(a) Calculate the total electric charge Q stored in the fully charged battery in Coulombs (C).\n(b) Calculate the total number of electrons n that pass through the circuit during complete battery discharge.\n(c) Calculate the operating runtime of the sensor in hours and years.',
    givenValues: {
      'Battery Capacity': '1200 mAh (1.20 Ah)',
      'Sensor Current (I)': '35.0 μA (3.50 x 10^-5 A)',
      'Elementary Charge (e)': '1.602 x 10^-19 C',
      'Seconds per Hour': '3600 s'
    },
    stepByStepSolution: [
      'Step 1: Calculate total charge in Coulombs: Q = Capacity (Ah) * 3600 s/h = (1.20 A·h) * (3600 s/h) = 4320 Coulombs.',
      'Step 2: Calculate total number of electrons: n = Q / e = (4320 C) / (1.602 x 10^-19 C/electron) = 2.697 x 10^22 electrons.',
      'Step 3: Calculate runtime in hours: Runtime = Capacity / Current = (1.20 Ah) / (3.50 x 10^-5 A) = 34,285.7 hours.',
      'Step 4: Convert runtime to years: Runtime = 34,285.7 / (24 * 365) = 3.91 years.'
    ],
    finalAnswer: 'Stored Charge Q = 4320 C; Total Electrons = 2.70 x 10²²; Sensor Runtime = 34,286 hours (3.91 years)'
  },
  circuitDiagram: {
    title: 'Charge Transfer and Conservation in a DC Circuit with Capacitive Storage',
    circuitId: 'ch2-charge-transfer',
    type: 'SCHEMATIC',
    asciiDiagram: `  [ DC POWER SOURCE (+3.3V) ]
         (+) ----------------- [ Switch S1 ] ----------------+
          |                                                  |
          |       Charge Flow: i(t) = dq/dt --->             |
          |                                            +-----+-----+
          |                                            |           |
          |                                          [ R_load ]  [ C_store ]
          |                                            |   (1k)    | (100uF)
          |                                            |           |
         (-) ------------------------------------------+-----------+
                                                           |
                                                         (GND 0V)`,
    diagramExplanation: {
      whatItRepresents: 'Charge transfer from a DC power source dividing into resistive load current and capacitive charge accumulation.',
      keyParts: ['DC Voltage Source (EMF charge pump)', 'Series Switch', 'Load Resistor (charge pass-through)', 'Storage Capacitor (charge accumulator)'],
      signalRelationships: 'When S1 closes, charge flows into C_store until Q = C·V. Charge flowing through R_load transfers continuous energy to heat without accumulating on the resistor.',
      whatToNotice: 'Resistors do not accumulate charge (dQ_R/dt = 0; I_in = I_out at every instant). Capacitors accumulate separated charge on their conductive plates.',
      commonMistake: 'Thinking that a resistor "consumes" charge (it only dissipates energy; every Coulomb entering one pin exits the other pin).'
    }
  },
  visuals: [
    {
      id: "ch2-charge-circuit-quantity-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Charge on the move: an electric spark",
      caption: "A spark is separated charge rushing back together — a tiny, violent transfer of coulombs through air that a strong field had pushed apart. This chapter treats charge like money in an account: counted, conserved, and tracked as it moves.",
      photo: {
        src: "/photos/ch2-l01-spark.jpg",
        alt: "Charge on the move: an electric spark",
        fileName: "Electric spark.jpg",
        credit: "Sagadattolembay",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Electric_spark.jpg",
      },
    },
    {
      id: "ch2-charge-circuit-quantity-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Where charge gathers: capacitor plates",
      caption: "Push electrons onto one plate of a capacitor and an equal positive charge is left behind on the other. The pair holds +Q and −Q while the total stays zero — charge is separated and stored, never created.",
      primary: true,
      diagramId: "ch2-d-charge-accumulation",
    },
    {
      id: "ch2-charge-circuit-quantity-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Counting coulombs with a stopwatch",
      caption: "Stand at one cross-section of a wire and count what passes: charge transferred is simply current multiplied by time. Two amperes for three seconds delivers exactly six coulombs past your counting plane.",
      diagramId: "ch2-p-charge-counting",
    },
    {
      id: "ch2-charge-circuit-quantity-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Supercapacitors: charge warehouses",
      caption: "These commercial supercapacitors store charge the way the diagram shows — separated across enormous internal surface areas — holding farads instead of microfarads, ready to release their coulombs in seconds rather than hours.",
      photo: {
        src: "/photos/ch2-l01-supercapacitors.jpg",
        alt: "Supercapacitors: charge warehouses",
        fileName: "Supercapacitor - ultracapacitor products of SECH SA.jpg",
        credit: "Sechsa",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Supercapacitor_-_ultracapacitor_products_of_SECH_SA.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'MOSFET Gate Charge (Q_g): Power MOSFET datasheets specify gate charge in nanocoulombs (e.g. Q_g = 45 nC). Gate driver ICs must supply this exact amount of charge to charge the gate capacitance C_iss and switch the transistor ON rapidly.',
    'Battery Fuel Gauges (Coulomb Counting): Modern battery management ICs (like the Texas Instruments BQ27441) do not merely measure voltage—they integrate current over time (Coulomb counting, Q = ∫ i dt) as one input to estimating remaining state of charge (SoC). The BQ27441 combines that counting with TI\'s Impedance Track™ cell modelling; note that its datasheet (TI SLUSBH1C) does NOT specify any fixed SoC accuracy such as ±1% — it publishes accuracy graphs for its voltage, current and temperature measurements only, and achieved SoC accuracy depends on configuration and cell characterisation.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'To measure accumulated charge on a circuit capacitor, connect a DMM set to DC Voltage mode across the capacitor terminals.',
      'Measure the settled DC voltage V (e.g. 5.00 V).',
      'Read the component capacitance C stamped on the casing (e.g. 220 μF).',
      'Calculate stored charge using Q = C · V = (220 × 10⁻⁶ F) · (5.00 V) = 1.10 mC (1.10 × 10⁻³ Coulombs).'
    ],
    expectedReading: 'Stable DC voltage corresponding to stored electrostatic charge.',
    safetyPrecautions: ['High-voltage capacitors (> 50 V) can store dangerous charge; always discharge with a 1 kΩ power resistor before touching leads.']
  },
  commonMisconceptions: [
    {
      misconception: 'Electric current uses up charge as it flows through components.',
      scientificReality: 'Charge is strictly conserved in every circuit. The current entering any component exactly equals the current exiting it. What is consumed is electric potential energy (converted into heat, light, or work), never the charge itself.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Microcontroller crashes intermittently whenever a nearby relay or motor switches OFF',
      probableCause: 'Electrostatic charge accumulation / inductive flyback surge coupling into high-impedance reset or GPIO pins',
      diagnosticCheck: 'Check for transient voltage spikes on reset pin with oscilloscope; verify TVS diodes and ground plane continuity',
      remedy: 'Add 100 nF ceramic decoupling capacitor directly across MCU VDD-GND pins, and place a flyback diode (1N4007) across the relay coil'
    }
  ],
  hardwareApplication: 'Battery management systems (BMS Coulomb counters), power MOSFET gate driver selection, and ESD protection diode networks.',
  practiceQuestions: [
    {
      id: 'q-ch2-1',
      question: 'A DC current of 500 mA (0.50 A) flows through an LED indicator for 2.0 minutes. What is the total electric charge Q transferred, and how many electrons passed through the LED?',
      options: [
        'Q = 1.0 C; n = 6.24 × 10¹⁸ electrons',
        'Q = 60.0 C; n = 3.75 × 10²⁰ electrons',
        'Q = 1000 C; n = 1.60 × 10¹⁹ electrons',
        'Q = 0.50 C; n = 3.12 × 10¹⁸ electrons'
      ],
      correctOptionIndex: 1,
      explanation: 'Time t = 2.0 min = 120 s. Charge Q = I · t = (0.50 A) · (120 s) = 60.0 Coulombs. Number of electrons n = Q / e = (60.0 C) / (1.602 × 10⁻¹⁹ C) = 3.745 × 10²⁰ electrons.',
      hint: 'Remember to convert minutes to seconds before multiplying by current.',
      punjabiExplanation: 'ਸਮਾਂ $t = 2.0\\text{ min} = 120\\text{ s}$ ਹੈ। ਕੁੱਲ ਚਾਰਜ $Q = I \\cdot t = 0.50\\text{ A} \\times 120\\text{ s} = 60.0\\text{ C}$ ਹੈ। ਇਲੈਕਟ੍ਰੌਨਾਂ ਦੀ ਗਿਣਤੀ $n = Q / e = 60 / (1.602 \\times 10^{-19}) = 3.75 \\times 10^{20}$ ਇਲੈਕਟ੍ਰੌਨ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain why electric charge is conserved in a closed circuit, and calculate how many Coulombs of charge are transferred by a 3.0 Ah battery discharging at a constant rate over 5 hours.',
    rubricCriteria: [
      'States the Law of Conservation of Charge: charge cannot be created or destroyed; electrons merely circulate through the closed loop.',
      'Calculates total charge in Coulombs: Q = (3.0 A·h) × 3600 s/h = 10,800 Coulombs (10.8 kC).',
      'Notes that the 5-hour discharge time dictates the average current (I = 3.0 Ah / 5 h = 0.6 A), but the total transferred charge remains exactly 10,800 C.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage',
      pageNumber: 33,
      sectionTitle: '2.2 Electric Charge and Coulombs'
    }
  ],
  punjabiSummary: 'ਇਲੈਕਟ੍ਰਿਕ ਚਾਰਜ ($Q$) ਸਰਕਟ ਦਾ ਸਭ ਤੋਂ ਬੁਨਿਆਦੀ ਤੱਤ ਹੈ, ਜਿਸਦੀ ਇਕਾਈ ਕੂਲੰਬ (Coulomb, C) ਹੈ। ਇੱਕ ਇਲੈਕਟ੍ਰੌਨ ਦਾ ਚਾਰਜ $e = 1.602 \\times 10^{-19}\\text{ C}$ ਹੁੰਦਾ ਹੈ। ਚਾਰਜ ਕਦੇ ਖਤਮ ਨਹੀਂ ਹੁੰਦਾ (Conservation of Charge); ਬੈਟਰੀ ਸਿਰਫ ਚਾਰਜ ਨੂੰ ਸਰਕਟ ਵਿੱਚ ਘੁਮਾਉਣ ਦਾ ਕੰਮ ਕਰਦੀ ਹੈ। $1\\text{ Ah} = 3600\\text{ Coulombs}$ ਹੁੰਦਾ ਹੈ।'
};
