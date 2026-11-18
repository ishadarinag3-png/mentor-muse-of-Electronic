import { CurriculumLesson } from '../../types';

export const LESSON_6_VOLTAGE_ENERGY_PER_CHARGE: CurriculumLesson = {
  id: 'ch2-voltage-energy-per-charge',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Voltage as Energy per Unit Charge: First-Principles Work and Energy Transfer',
  shortDescription: 'Master voltage from foundational physics: V = W/Q, Joules per Coulomb, energy gained across active sources vs energy dissipated in passive loads.',
  estimatedMinutes: 26,
  learningObjectives: [
    'Formulate voltage from first principles as energy transferred per unit electric charge: V = W / Q.',
    'Apply the energy relationship W = Q · V = I · V · t to calculate mechanical, chemical, and electrical work.',
    'Differentiate energy delivery in active sources (charges gain potential energy) from energy dissipation in passive loads (charges lose potential energy).',
    'Calculate the kinetic energy acquired by charged particles in electric fields using electron-volts (1 eV = 1.602 × 10⁻¹⁹ J).'
  ],
  prerequisites: ['ch2-charge-circuit-quantity', 'ch2-electric-potential'],
  whyItMatters: 'Voltage is the electrical equivalent of thermodynamic pressure and mechanical height. Understanding that 1 Volt means exactly 1 Joule of energy transferred for every Coulomb of charge allows engineers to seamlessly link electrical energy consumption with battery chemical storage, motor mechanical torque, and thermal heat generation.',
  intuitionAnalogy: 'Imagine a ski resort with a chairlift and ski slopes. The chairlift (the battery or voltage source) does work against gravity to lift skiers (charges) up to the top of the mountain, giving each skier potential energy proportional to the mountain height (voltage). As skiers glide down through moguls and friction (resistors and loads), they lose that potential energy, converting it into heat and motion. By the time skiers reach the base lodge (ground, 0V), all potential energy has been converted, and the chairlift lifts them up again.',
  microscopicPhysics: 'When a chemical battery converts chemical bond energy into electrostatic potential energy, it forces positive ions and electrons apart against their mutual electrostatic attraction. This separates charge across its terminals, creating an internal chemical potential difference. Moving a packet of charge \\Delta Q through a potential rise of \\Delta V transfers electrical energy \\Delta W = \\Delta Q \\cdot \\Delta V into the circuit. When this charge subsequently drifts through a resistive conductor under the influence of the internal electric field \\vec{E}, the field does work on the electrons, accelerating them. Inelastic collisions with lattice atoms (phonon emissions) immediately transfer this kinetic energy into thermal lattice vibrations, heating the material.',
  formalDefinition: 'Voltage (symbol V or v) is the measure of electric potential energy transferred or work done per unit electric charge as it moves between two points in a circuit: V = \\frac{dW}{dQ}. One Volt equals one Joule per Coulomb (1 V = 1 J/C).',
  coreTheory: 'Fundamental Energy Equations:\n1. First-Principles Voltage Equation:\n   V = \\frac{W}{Q} \\quad \\Longleftrightarrow \\quad W = Q \\cdot V\n   where W is energy in Joules, Q is charge in Coulombs, and V is voltage in Volts.\n2. Time-Dependent Energy Transfer:\n   Since charge Q = I · t (for constant current I), the total electrical energy transferred over time t is:\n   W = I \\cdot t \\cdot V = V \\cdot I \\cdot t = P \\cdot t\n3. Active vs Passive Energy Transfer:\n   - Active Source (Power Delivery): Charges move from lower potential to higher potential inside the source (current exits the (+) terminal), gaining electrical potential energy at the expense of chemical or mechanical energy: W_{\\text{supplied}} = Q \\cdot V_s.\n   - Passive Load (Power Absorption): Charges move from higher potential to lower potential through the load (current enters the (+) terminal), losing electrical potential energy and converting it into heat, light, or work: W_{\\text{dissipated}} = Q \\cdot V_{\\text{load}}.\n4. The Electron-Volt (eV):\n   In semiconductor physics, energy is often expressed in electron-volts (eV), the kinetic energy gained by an electron moving through an electric potential difference of exactly 1 Volt:\n   1 \\text{ eV} = (1.602176634 \\times 10^{-19} \\text{ C}) \\times (1.0 \\text{ V}) = 1.602176634 \\times 10^{-19} \\text{ Joules}.',
  mathematicalModel: [
    {
      id: 'eq-voltage-work',
      name: 'Voltage as Work per Unit Charge',
      latex: 'V = \\frac{W}{Q}',
      plain: 'V = W / Q',
      variables: [
        { symbol: 'V', meaning: 'Voltage / Potential Difference', unit: 'Volts (V = J/C)' },
        { symbol: 'W', meaning: 'Energy Transferred or Work Performed', unit: 'Joules (J)' },
        { symbol: 'Q', meaning: 'Quantity of Electric Charge Moved', unit: 'Coulombs (C)' }
      ],
      workedSubstitution: 'W = 450 J, Q = 37.5 C => V = 450 J / 37.5 C = 12.0 Volts',
      result: '12.0 V',
      calculatorFormulaId: 'voltage_work_formula'
    },
    {
      id: 'eq-energy-charge-voltage',
      name: 'Electrical Energy Transferred',
      latex: 'W = Q \\cdot V = I \\cdot V \\cdot t',
      plain: 'W = Q * V = I * V * t',
      variables: [
        { symbol: 'W', meaning: 'Total Electrical Energy', unit: 'Joules (J)' },
        { symbol: 'I', meaning: 'Current', unit: 'Amperes (A)' },
        { symbol: 'V', meaning: 'Voltage', unit: 'Volts (V)' },
        { symbol: 't', meaning: 'Duration', unit: 'Seconds (s)' }
      ],
      workedSubstitution: 'I = 3.0 A, V = 120.0 V, t = 60.0 s => W = (3.0 A) * (120.0 V) * (60.0 s) = 21,600 Joules (21.6 kJ)',
      result: '21.6 kJ'
    }
  ],
  derivationSteps: [
    'By definition of mechanical work, dW = F · dl.',
    'In an electric field E, electrostatic force on charge q is F = q·E.',
    'Substitute force into work integral: dW_field = q (E · dl) — this is the work done BY the field on the charge.',
    'Integrate along path between points A and B: W_field = q ∫_{A}^{B} E · dl.',
    'Potential difference is defined by the work an external agent must do AGAINST the field: ΔV = V_B − V_A = −∫_{A}^{B} E · dl, so W_ext = +q · ΔV while W_field = −q · ΔV (the convention Lesson 5 uses). The energy transferred per unit charge has magnitude |W| / q = |ΔV| (in J/C or Volts) — the sign records who does the work, not a different voltage.'
  ],
  assumptions: [
    'No non-conservative time-varying magnetic induction along the integration path.',
    'Thermal energy generated by friction/collisions is completely accounted for by work done.'
  ],
  workedExample: {
    problemStatement: 'A 12.8 V, 100 Ah Lithium Iron Phosphate (LiFePO4) battery pack powers an off-grid telecommunications node.\n(a) Calculate the total electric charge Q stored in the fully charged battery in Coulombs.\n(b) Calculate the total electrical energy stored in the battery in Joules (J), Watt-hours (Wh), and Kilowatt-hours (kWh).\n(c) If the telecom load draws a constant current of 4.00 A, calculate the total energy delivered to the load in 10.0 hours.',
    givenValues: {
      'Nominal Battery Voltage (V)': '12.8 V',
      'Battery Capacity': '100 Ah',
      'Load Current (I)': '4.00 A',
      'Operating Time (t)': '10.0 hours (36,000 s)'
    },
    stepByStepSolution: [
      'Step 1: Calculate total charge in Coulombs: Q = (100 A·h) * (3600 s/h) = 360,000 Coulombs (3.60 x 10^5 C).',
      'Step 2: Calculate total stored energy in Joules: W_total = Q * V = (360,000 C) * (12.8 V) = 4,608,000 Joules (4.608 MJ).',
      'Step 3: Convert energy to Watt-hours and kWh: W_Wh = Capacity (Ah) * Voltage (V) = (100 Ah) * (12.8 V) = 1280 Wh = 1.28 kWh.',
      'Step 4: Calculate energy consumed in 10 hours: W_10h = I * V * t = (4.00 A) * (12.8 V) * (36,000 s) = 1,843,200 J = 512 Wh (0.512 kWh).'
    ],
    finalAnswer: 'Total Charge Q = 360,000 C; Total Energy = 4.61 MJ (1280 Wh / 1.28 kWh); 10-Hour Consumption = 1.84 MJ (512 Wh)'
  },
  circuitDiagram: {
    title: 'Energy Transformation Cycle: Active Source Potential Rise vs Passive Load Potential Drop',
    circuitId: 'ch2-energy-transfer-cycle',
    type: 'SCHEMATIC',
    asciiDiagram: `  ====================== ENERGY TRANSFER CYCLE ======================
  
   (+) [ POTENTIAL RISE: +12V ] ---------------------> (+) [ POTENTIAL DROP: -12V ]
       |  Chemical Energy -> Electrical Energy               |  Electrical Energy -> Heat/Light
     [BATTERY]                                             [LOAD RESISTOR]
       |  Charges gain W = Q*V                               |  Charges lose W = Q*V
   (-) [ GROUND REFERENCE: 0V ] <--------------------- (-) [ GROUND REFERENCE: 0V ]`,
    diagramExplanation: {
      whatItRepresents: 'Closed circuit illustrating conservation of energy through potential rise in the source and potential drop in the load.',
      keyParts: ['Active Voltage Source (Energy Injector)', 'Connecting Wires (zero voltage drop)', 'Passive Resistive Load (Energy Dissipator)'],
      signalRelationships: 'Charges enter the negative battery terminal with 0 J of potential energy, gain 12 J per Coulomb across the chemical cells, travel to the load, and lose all 12 J per Coulomb as heat inside the load.',
      whatToNotice: 'The net change in potential energy for a charge completing a full closed loop is exactly zero: ΔW_loop = Q·(+V_s) + Q·(-V_load) = 0.',
      commonMistake: 'Thinking that voltage is a physical substance flowing through the wire (current flows; voltage is the energy carried per unit of flowing charge).'
    }
  },
  visuals: [
    {
      id: "ch2-voltage-energy-per-charge-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Small cells, honest joules",
      caption: "Each AA cell is a 1.5 V promise: every coulomb it pushes around a circuit receives 1.5 joules of energy. Voltage ratings on batteries are really energy-per-charge ratings — this lesson makes that precise.",
      photo: {
        src: "/photos/ch2-l06-aa-batteries.jpg",
        alt: "Small cells, honest joules",
        fileName: "IKEA LADDA rechargeable AA-batteries.jpg",
        credit: "RAIL P (RAIL.PHOTOGRAPHY)",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:IKEA_LADDA_rechargeable_AA-batteries.jpg",
      },
    },
    {
      id: "ch2-voltage-energy-per-charge-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Volts are joules per coulomb",
      caption: "Compare the energy ticket each coulomb receives: 1.5 J from an AA cell, 12 J from a car battery. The charge is the same courier in both cases — only the energy it carries differs, and that difference is the voltage.",
      primary: true,
      diagramId: "ch2-d-energy-per-charge",
    },
    {
      id: "ch2-voltage-energy-per-charge-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The per-coulomb ledger",
      caption: "Follow one coulomb around a loop with a notebook: the source credits it 12 J, the lamp spends 7 J on light and heat, the motor spends 5 J on motion, and it returns with an empty account. Energy bookkeeping always balances.",
      diagramId: "ch2-p-loop-energy-ledger",
    },
    {
      id: "ch2-voltage-energy-per-charge-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "A powerbank is an energy courier service",
      caption: "Charging a phone is per-charge energy transfer in daily life: the powerbank's coulombs arrive carrying joules, deliver them to the phone battery's chemistry, and the phone later spends them the same way.",
      photo: {
        src: "/photos/ch2-l06-powerbank.jpg",
        alt: "A powerbank is an energy courier service",
        fileName: "Charging smartphone with powerbank 20180312.jpg",
        credit: "Santeri Viinamäki",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Charging_smartphone_with_powerbank_20180312.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Electric Vehicle Battery Rating: EV battery packs are rated in kilowatt-hours (kWh) rather than just Ampere-hours (Ah) because energy capacity determines driving range: Energy (kWh) = Voltage (V) × Capacity (Ah) / 1000.',
    'Silicon Bandgap Energy (E_g): In semiconductors, the energy required to promote a valence electron into the conduction band is ~1.12 eV in silicon (equivalent to moving an electron across a 1.12 V potential barrier).'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'To measure energy consumption of a DC load, measure the load DC voltage V using a DMM connected in parallel.',
      'Measure load DC current I using a second DMM connected in series.',
      'Multiply voltage and current to get instantaneous power: P = V · I.',
      'Integrate over operating time t in seconds to calculate total Joules: W = P · t (or divide by 3600 for Watt-hours).'
    ],
    expectedReading: 'Stable DC voltage and current values used for energy calculation.',
    safetyPrecautions: ['Ensure meter probes and clips are insulated and rated for circuit voltage to prevent accidental shock.']
  },
  commonMisconceptions: [
    {
      misconception: 'A 12V car battery and a 12V bank of eight 1.5V AA cells deliver the same energy.',
      scientificReality: 'Both provide 12 Volts (12 Joules per Coulomb), but a car battery stores ~60 Ah (2.6 MJ of energy) and can deliver 500 A of current, whereas AA cells store only ~2.5 Ah (108 kJ) and cannot deliver high current due to high internal resistance.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Portable medical monitor runs for only 45 minutes instead of the specified 8 hours on a full battery charge',
      probableCause: 'Degraded battery chemistry with elevated internal impedance and severely reduced charge storage capacity (Ah)',
      diagnosticCheck: 'Perform a controlled constant-current discharge test; measure elapsed time until terminal voltage drops to cut-off (e.g. 3.0V/cell)',
      remedy: 'Replace the depleted lithium-ion battery cell pack and recalibrate the BMS gas gauge IC'
    }
  ],
  hardwareApplication: 'Battery pack sizing for electric vehicles and solar energy storage, low-power IoT energy budgeting, and power supply design.',
  practiceQuestions: [
    {
      id: 'q-ch2-6',
      question: 'How much electrical energy in Joules is delivered when a total charge of 250 Coulombs passes through a 24.0 V industrial DC solenoid valve?',
      options: [
        'W = 10.4 J',
        'W = 6000 J (6.00 kJ)',
        'W = 274 J',
        'W = 144 kJ'
      ],
      correctOptionIndex: 1,
      explanation: 'Electrical energy W = Q · V = (250 C) · (24.0 V) = 6000 Joules = 6.00 kJ.',
      hint: 'Apply the fundamental voltage definition: Energy W = Charge Q × Voltage V.',
      punjabiExplanation: 'ਕੁੱਲ ਐਨਰਜੀ $W = Q \\cdot V = 250\\text{ C} \\times 24.0\\text{ V} = 6000\\text{ Joules} = 6.00\\text{ kJ}$ ਹੁੰਦੀ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain the first-principles relationship between energy, work, charge, and voltage (V = W/Q), and explain why battery capacity is properly expressed in Watt-hours rather than Ampere-hours when comparing batteries of different chemistries.',
    rubricCriteria: [
      'States the fundamental definition of 1 Volt as 1 Joule of work per Coulomb of charge (V = W/Q).',
      'Explains that Ampere-hours (Ah) only measures total charge (Q = Ah × 3600), not total energy.',
      'Demonstrates that multiplying charge capacity by cell voltage (Wh = V × Ah) gives true energy, allowing direct comparison between different chemistries (e.g., 3.7V Li-ion vs 1.2V NiMH vs 12V Lead-Acid).'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage',
      pageNumber: 40,
      sectionTitle: '2.4 Voltage: Energy and Potential'
    }
  ],
  punjabiSummary: 'ਵੋਲਟੇਜ ਅਸਲ ਵਿੱਚ ਪ੍ਰਤੀ ਯੂਨਿਟ ਚਾਰਜ ਦੁਆਰਾ ਲਿਜਾਈ ਜਾਣ ਵਾਲੀ ਐਨਰਜੀ ਹੈ: $V = W/Q$ (1 Volt = 1 Joule per Coulomb)। ਬੈਟਰੀ ਚਾਰਜਾਂ ਨੂੰ ਐਨਰਜੀ ਦੇ ਕੇ ਉੱਚੇ ਪੋਟੈਂਸ਼ੀਅਲ \'ਤੇ ਪਹੁੰਚਾਉਂਦੀ ਹੈ, ਅਤੇ ਲੋਡ (ਰਜਿਸਟਰ/ਮੋਟਰ) ਵਿੱਚ ਉਹ ਐਨਰਜੀ ਗਰਮੀ ਜਾਂ ਕੰਮ ਵਿੱਚ ਬਦਲ ਜਾਂਦੀ ਹੈ।'
};
