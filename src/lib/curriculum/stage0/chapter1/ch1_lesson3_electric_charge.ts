import { CurriculumLesson } from '../../types';

export const LESSON_3_ELECTRIC_CHARGE: CurriculumLesson = {
  id: 'ch1-electric-charge',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_1_INTRO',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 1: Nature of Electricity & Atomic Structure',
  title: 'Electric Charge: Elementary Quantization, Coulombs, and Conservation',
  shortDescription: 'Master the fundamental physical quantity of electricity: charge polarity, discrete quantization Q = n·e, the SI Coulomb, and global charge conservation.',
  estimatedMinutes: 25,
  learningObjectives: [
    'Define electric charge as a fundamental conserved property of matter.',
    'State the magnitude of the elementary charge e = 1.602176634 × 10⁻¹⁹ C and calculate discrete charge packets Q = n·e.',
    'Apply the Law of Conservation of Electric Charge to circuits (Kirchhoff’s Current Law foundation).',
    'Distinguish between static charge accumulation (electrostatics/capacitance) and continuous dynamic charge flow (current).'
  ],
  prerequisites: ['ch1-matter-atomic-structure'],
  whyItMatters: 'Every circuit behavior—from charging a smartphone battery or storing bits in DRAM capacitors to current flow in PCB copper traces—is a direct manifestation of charge accumulation, conservation, and motion. Misunderstanding charge leads to confusion regarding battery capacity (Ah), static discharge damage (ESD), and capacitive coupling.',
  intuitionAnalogy: 'Think of electric charge like grains of fine sand (electrons). A single grain of sand is tiny and barely noticeable (elementary charge e = 1.602 × 10⁻¹⁹ C). A standard bucket of sand contains trillions of grains (1 Coulomb of charge ≈ 6.242 × 10¹⁸ electrons). You can pour the sand steadily through a tube (current in Amperes), store it in a container (charge in a capacitor), or dump it suddenly (static discharge / spark).',
  microscopicPhysics: 'Electric charge is an invariant intrinsic quantum property of fundamental fermions. Quarks possess fractional charges (±1/3 e, ±2/3 e), but in isolated stable matter, all observable free charges exist exclusively in integer multiples of the elementary charge e = 1.602176634 × 10⁻¹⁹ Coulombs. Electrons carry exactly -e (-1.602 × 10⁻¹⁹ C), while protons carry exactly +e (+1.602 × 10⁻¹⁹ C). Matter is macroscopically neutral when the local number of protons equals the number of electrons. When an imbalance ΔN occurs, the object acquires a net charge Q = ΔN · e. Charge can neither be created nor destroyed in any closed isolated system; it can only be separated, transferred, or relocated.',
  formalDefinition: 'Electric charge (symbol Q or q) is the physical property of matter that causes it to experience a force when placed in an electromagnetic field. In the SI system, charge is a derived unit measured in Coulombs (C), defined as the quantity of charge transported by a constant electric current of one Ampere in one second: 1 C = 1 A · s.',
  coreTheory: 'Two immutable physical laws govern charge in electronics:\n1. Principle of Charge Quantization: Any observable charge Q must satisfy Q = n · e, where n is an integer (positive or negative) and e = 1.602176634 × 10⁻¹⁹ C.\n2. Law of Conservation of Charge: In any closed physical volume or circuit node, the net rate of charge accumulation equals the net incoming charge flow: dQ_enclosed / dt = I_in - I_out. In steady-state circuits (dQ/dt = 0), this directly yields Kirchhoff’s Current Law (Σ I_in = Σ I_out).\n\nCharge manifests in two primary circuit modes:\n- Dynamic Charge Flow (Current I = dq/dt): Moving charges in conductors producing magnetic fields and power delivery.\n- Static Charge Accumulation (Capacitance Q = C · V): Separated charges on opposing conductor plates generating electrostatic electric fields and storing potential energy.',
  mathematicalModel: [
    {
      id: 'eq-charge-quantization',
      name: 'Charge Quantization Formula',
      latex: 'Q = n \\cdot e',
      plain: 'Q = n * e',
      variables: [
        { symbol: 'Q', meaning: 'Total Net Electric Charge', unit: 'Coulombs (C)' },
        { symbol: 'n', meaning: 'Number of Excess / Deficient Elementary Charges', unit: 'Integer (Dimensionless)' },
        { symbol: 'e', meaning: 'Elementary Charge Constant (1.602176634 x 10^-19)', unit: 'Coulombs (C)' }
      ],
      workedSubstitution: 'n = 6.2415 x 10^18 electrons => Q = (6.2415 x 10^18) * (1.60218 x 10^-19 C) = 1.0 C',
      result: '1.0 C',
      calculatorFormulaId: 'charge_q_ne'
    },
    {
      id: 'eq-charge-current-integral',
      name: 'Charge as Time-Integrated Current',
      latex: 'Q = \\int_{t_1}^{t_2} I(t) \\, dt',
      plain: 'Q = integral(I(t) dt)',
      variables: [
        { symbol: 'Q', meaning: 'Total Accumulated / Transferred Charge', unit: 'Coulombs (C)' },
        { symbol: 'I(t)', meaning: 'Electric Current Function of Time', unit: 'Amperes (A)' },
        { symbol: 't', meaning: 'Time Interval', unit: 'Seconds (s)' }
      ],
      workedSubstitution: 'I = 2.0 A (constant), t = 10 s => Q = 2.0 * 10 = 20.0 C',
      result: '20.0 C'
    }
  ],
  derivationSteps: [
    'Define electric current as the instantaneous rate of charge flow: I(t) = dq/dt.',
    'Separate variables: dq = I(t) dt.',
    'Integrate both sides over the time interval from t1 to t2: Q = int_{t1}^{t2} I(t) dt.',
    'For constant current I_DC, integration yields Q = I_DC · Delta t.',
    'Because charge is carried by discrete subatomic particles, equate total charge to particle count: Q = n · e.'
  ],
  assumptions: [
    'Classical continuum limit valid when dealing with macroscopic currents (trillions of electrons).',
    'Conservation of local and global charge in the circuit boundary.'
  ],
  workedExample: {
    problemStatement: 'A smartphone battery charging circuit delivers a constant current of 1.50 A for 45.0 minutes. Calculate: (a) the total charge Q transferred to the battery in Coulombs, (b) the total charge in Ampere-hours (Ah), and (c) the total number of individual electrons n transported into the battery cells.',
    givenValues: {
      'Charging Current (I)': '1.50 A',
      'Charging Time (t)': '45.0 minutes (2700 seconds)',
      'Elementary Charge (e)': '1.60218 x 10^-19 C'
    },
    stepByStepSolution: [
      'Step 1: Calculate total charge in Coulombs using Q = I * t: Q = 1.50 A * 2700 s = 4050.0 Coulombs (4.05 kC).',
      'Step 2: Convert charge to Ampere-hours (Ah): Q_Ah = (1.50 A) * (45.0 min / 60 min/h) = 1.50 * 0.75 h = 1.125 Ampere-hours (1125 mAh).',
      'Step 3: Calculate the number of electrons n = Q / e: n = (4050.0 C) / (1.60218 x 10^-19 C/electron) = 2.5278 x 10^22 electrons.'
    ],
    finalAnswer: 'Total Charge = 4050 C (1.125 Ah); Electron Count n = 2.53 x 10²² electrons'
  },
  circuitDiagram: {
    title: 'Charge Dynamics: Capacitor Storage vs Closed Wire Flow',
    circuitId: 'ch1-charge-dynamics',
    type: 'SCHEMATIC',
    asciiDiagram: `  DYNAMIC CHARGE FLOW (Current):
  [ Battery + ] ----> [ Electrons drift in wire (-e) ] ----> [ Lamp / Load ] ----> [ Battery - ]
  (Charges continuously pass through; net charge on wire remains exactly 0)
  
  STATIC CHARGE ACCUMULATION (Capacitor):
  [ + Voltage Rail ] ----------------+
                                     |
                          +---------------------+  Top Plate: +Q (Deficiency of electrons)
                          |  + + + + + + + + +  |
                          |=====================|  Dielectric Insulation Barrier (E-field)
                          |  - - - - - - - - -  |
                          +---------------------+  Bottom Plate: -Q (Excess of electrons)
                                     |
  [ Ground 0V Rail ] ----------------+`,
    diagramExplanation: {
      whatItRepresents: 'Contrasting continuous closed-loop charge flow in a resistor vs stationary charge separation on capacitor plates.',
      keyParts: ['Current-carrying conductor', 'Capacitor conductive plates', 'Dielectric insulation barrier'],
      signalRelationships: 'In a wire, current flows but net wire charge is zero. In a capacitor, current cannot cross the dielectric, so charge accumulates as Q = C · V.',
      whatToNotice: 'Even when a capacitor stores +Q on one plate and -Q on the other, the entire component as a whole remains globally neutral (+Q + (-Q) = 0).',
      commonMistake: 'Thinking that a charged capacitor has a net non-zero charge overall.'
    }
  },
  visuals: [
    {
      id: "ch1-electric-charge-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Charge you can see: static attraction",
      caption: "Rubbing transfers electrons onto the balloon, giving it a net negative charge. The charged balloon then pulls the neutral hair toward it — charge at work, with no wires and no battery.",
      photo: {
        src: "/photos/ch1-l03-hair-balloon.jpg",
        alt: "Charge you can see: static attraction",
        fileName: "Attractive-electric-force-between-hair-and-balloon.jpg",
        credit: "MikeRun",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Attractive-electric-force-between-hair-and-balloon.jpg",
      },
    },
    {
      id: "ch1-electric-charge-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Charge comes in packets of e",
      caption: "There is no such thing as half an electron's charge: every free charge is a whole multiple of e = 1.602 × 10⁻¹⁹ C. One coulomb — the unit used in circuit work — is the charge of about 6.24 × 10¹⁸ electrons.",
      primary: true,
      diagramId: "ch1-d-charge-quantization",
    },
    {
      id: "ch1-electric-charge-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Three ways to charge an object",
      caption: "Friction moves electrons between materials, contact shares charge by touch, and induction rearranges charge inside a neutral object without touching it. In all three, total charge is conserved — it is only ever moved, never made.",
      diagramId: "ch1-p-charging-process",
    },
    {
      id: "ch1-electric-charge-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "A machine for piling up charge: the Van de Graaff generator",
      caption: "A moving belt carries charge up to the metal dome, where it accumulates — the same friction-and-transport idea as the balloon, engineered to reach hundreds of thousands of volts for physics experiments.",
      photo: {
        src: "/photos/ch1-l03-van-de-graaff.jpg",
        alt: "A machine for piling up charge: the Van de Graaff generator",
        fileName: "Muller Van de Graaff generator demonstration.jpg",
        credit: "Drbaker171 at English Wikipedia",
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Muller_Van_de_Graaff_generator_demonstration.jpg",
      },
    }
  ],
  practicalInterpretation: [
    'Battery capacity is universally rated in milliampere-hours (mAh) or Ampere-hours (Ah), which are simply direct units of total electric charge (1 Ah = 3600 Coulombs). A 5000 mAh battery stores 18,000 Coulombs of movable charge.',
    'Electrostatic Discharge (ESD): Walking across a carpet can separate a tiny charge of just 1.0 µC (10⁻⁶ C), but on the low parasitic capacitance of a human body (~100 pF), this small charge generates V = Q/C = 10⁻⁶ / 10⁻¹⁰ = 10,000 Volts, which can instantly puncture the 5nm gate oxide of a MOSFET.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'To measure accumulated charge on a capacitor, set DMM to DC Voltage mode.',
      'Measure the terminal voltage V across the known capacitance C.',
      'Calculate stored charge using Q = C · V.'
    ],
    expectedReading: 'For a 1000 µF capacitor charged to 12.0 V, stored charge is Q = (1000 x 10⁻⁶ F) * 12.0 V = 0.012 C (12 mC).',
    safetyPrecautions: ['Always discharge high-voltage capacitors through a 1 kΩ power resistor before touching; never short with a screwdriver.']
  },
  commonMisconceptions: [
    {
      misconception: 'When a battery runs flat, it has run out of electrons.',
      scientificReality: 'The battery contains the exact same number of electrons when fully discharged as when fresh. What has been depleted is the chemical potential energy that drove the electrons through the circuit.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'A CMOS microcontroller IC dies permanently during PCB assembly with no visible smoke or burn marks',
      probableCause: 'Electrostatic Discharge (ESD): ungrounded human operator transferred static charge to a sensitive GPIO pin, causing dielectric gate breakdown',
      diagnosticCheck: 'Check pin impedance to ground; if blown, pin exhibits internal short (< 50 Ω) or floating leakage',
      remedy: 'Use ESD-safe wrist straps, anti-static workstations, and place TVS (Transient Voltage Suppressor) diodes on all external I/O lines'
    }
  ],
  hardwareApplication: 'Battery capacity specification (Li-ion/LiFePO4 BMS), DRAM capacitor memory cell refresh, and ESD protection circuit design.',
  practiceQuestions: [
    {
      id: 'q-ch1-3',
      question: 'How many Coulombs of charge are stored in a standard 4000 mAh smartphone battery cell?',
      options: [
        '4,000 C',
        '14,400 C',
        '240,000 C',
        '1.602 x 10^-19 C'
      ],
      correctOptionIndex: 1,
      explanation: '4000 mAh = 4.0 Ah. Since 1 hour = 3600 seconds, total charge Q = (4.0 A) * (3600 s) = 14,400 Coulombs.',
      hint: 'Remember that 1 Ah = 1 Ampere * 3600 seconds = 3600 Coulombs.',
      punjabiExplanation: '4000 mAh = 4.0 Ah ਹੁੰਦਾ ਹੈ। 1 ਘੰਟੇ ਵਿੱਚ 3600 ਸਕਿੰਟ ਹੁੰਦੇ ਹਨ, ਇਸ ਲਈ ਕੁੱਲ ਚਾਰਜ Q = 4.0 * 3600 = 14,400 ਕੂਲੰਬ (Coulombs) ਬਣਦਾ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'State the Law of Conservation of Electric Charge and derive Kirchhoff’s Current Law (KCL) for an electrical circuit node directly from this principle.',
    rubricCriteria: [
      'States that total electric charge in an isolated system cannot be created or destroyed.',
      'Expresses charge continuity at a circuit node: dQ/dt = Σ I_in - Σ I_out.',
      'Explains that in steady-state (lumped circuits), charge cannot accumulate indefinitely at a dimensionless junction (dQ/dt = 0), yielding Σ I_in = Σ I_out.'
    ]
  },
  bookReferences: [
    {
      bookId: 'art-of-electronics',
      bookTitle: 'The Art of Electronics (3rd Edition)',
      author: 'Horowitz & Hill',
      chapter: 'Chapter 1: Foundations',
      pageNumber: 2,
      sectionTitle: '1.2 Voltage and Current'
    }
  ],
  punjabiSummary: 'ਇਲੈਕਟ੍ਰਿਕ ਚਾਰਜ (Electric Charge) ਪਦਾਰਥ ਦਾ ਮੁੱਢਲਾ ਗੁਣ ਹੈ। ਸਭ ਤੋਂ ਛੋਟਾ ਸੁਤੰਤਰ ਚਾਰਜ ਇੱਕ ਇਲੈਕਟ੍ਰੌਨ ਦਾ ਹੁੰਦਾ ਹੈ ($e = 1.602 \\times 10^{-19}\\text{ C}$)। ਚਾਰਜ ਹਮੇਸ਼ਾ ਕੁਆਂਟਾਈਜ਼ਡ ਹੁੰਦਾ ਹੈ ($Q = n \\cdot e$) ਅਤੇ ਇਸਨੂੰ ਕਦੇ ਖਤਮ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਦਾ (Conservation of Charge), ਸਿਰਫ਼ ਇੱਕ ਥਾਂ ਤੋਂ ਦੂਜੀ ਥਾਂ ਭੇਜਿਆ ਜਾ ਸਕਦਾ ਹੈ।'
};
