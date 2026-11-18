import { CurriculumLesson } from '../../types';

export const LESSON_2_ELECTRIC_CURRENT: CurriculumLesson = {
  id: 'ch2-electric-current',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Electric Current: Rate of Charge Flow, Current Types, and Conventions',
  shortDescription: 'Master electric current: instantaneous I = dQ/dt vs average I = ΔQ/Δt, Amperes, DC vs AC vs pulsed waveforms, conventional current vs electron flow, and circuit continuity.',
  estimatedMinutes: 28,
  learningObjectives: [
    'Define electric current as the time rate of charge flow: I = dQ/dt, with SI unit Ampere (1 A = 1 C/s).',
    'Differentiate instantaneous current i(t) from average current I_avg across non-constant waveforms.',
    'Classify and analyze Direct Current (DC), Alternating Current (AC), and pulsed/PWM current waveforms.',
    'Clarify the historical conventional current direction (positive to negative) vs physical electron drift direction (negative to positive).',
    'Evaluate open-circuit conditions (I = 0) and short-circuit conditions (dangerously high I_sc).'
  ],
  prerequisites: ['ch2-charge-circuit-quantity'],
  whyItMatters: 'Current represents the active physical flow that delivers electrical power, lights LEDs, drives electric motors, and charges batteries. Measuring current correctly and choosing proper wire gauges prevents catastrophic trace burnout, fire hazards, and component destruction.',
  intuitionAnalogy: 'Think of electric current like the flow rate of water through a water pipe measured in liters per second. Electric current measures how many Coulombs of charge pass through a cross-section of wire every second (1 Ampere = 1 Coulomb per second ≈ 6.24 × 10¹⁸ electrons/sec). If the valve is closed (open circuit), water pressure (voltage) can be present, but the flow rate (current) is strictly zero.',
  microscopicPhysics: 'When an internal electric field \\vec{E} is established inside a conductor, it exerts a continuous electrostatic Lorentz force \\vec{F} = -e\\vec{E} on free conduction electrons. These electrons accelerate and undergo repeated inelastic collisions with vibrating metal lattice ions (Drude scattering). The resulting net directional movement is characterized by an average drift velocity \\vec{v}_d. The macroscopic scalar current I passing through a cross-sectional area A is the surface integral of current density: I = \\int_{A} \\vec{J} \\cdot d\\vec{A} = n \\cdot q \\cdot A \\cdot v_d, where n is free carrier concentration (n ≈ 8.5 × 10²⁸ m⁻³ in copper).',
  formalDefinition: 'Electric current (symbol I or i) is the fundamental physical quantity representing the net time rate of electric charge transfer through a specified surface or conductor cross-section: i(t) = \\lim_{\\Delta t \\to 0} \\frac{\\Delta Q}{\\Delta t} = \\frac{dQ}{dt}. The SI base unit is the Ampere (A).',
  coreTheory: 'Key Principles of Electric Current:\n1. Rate of Charge Flow Definition:\n   i(t) = \\frac{dQ(t)}{dt} \\quad \\Longleftrightarrow \\quad Q(t) = \\int_{0}^{t} i(\\tau) d\\tau + Q_0\n   For constant steady-state current: I = \\frac{Q}{t}.\n2. The Ampere (SI Base Unit):\n   1 \\text{ Ampere (A)} = 1 \\text{ Coulomb per second (C/s)} = 6.2415 \\times 10^{18} \\text{ electrons/second}.\n3. Waveform Classifications:\n   - Direct Current (DC): Current flows strictly in one unidirectional path with constant or slowly varying magnitude (e.g. batteries, linear regulated supplies).\n   - Alternating Current (AC): Current periodically reverses direction with sinusoidal or complex waveform: i(t) = I_{\\text{peak}} \\sin(2\\pi f t) (e.g. mains power grid at 50/60 Hz).\n   - Pulsed / PWM Current: Current switches rapidly between discrete levels (e.g. digital clock lines, buck converter inductor current, motor PWM drivers).\n4. Conventional Current vs Electron Flow:\n   - Conventional Current (Franklin’s Convention): Assumes flow of positive charge carriers from higher potential (+) to lower potential (-). This standard is universal in circuit analysis, schematic symbols, and Kirchhoff’s Laws.\n   - Physical Electron Flow: In metallic conductors, negatively charged electrons physically drift in the opposite direction, from negative (-) to positive (+).\n5. Circuit Continuity Limits:\n   - Open Circuit: A physical break in the conductive path (infinite resistance R = ∞) forces current to exactly zero: I = 0 A.\n   - Short Circuit: A zero-resistance bypass path (R ≈ 0 Ω) causes current to spike to destructive levels limited only by source internal resistance: I_{\\text{sc}} = V_{\\text{th}} / R_{\\text{int}}.',
  mathematicalModel: [
    {
      id: 'eq-instantaneous-current',
      name: 'Instantaneous Electric Current',
      latex: 'i(t) = \\frac{dQ}{dt}',
      plain: 'i(t) = dQ/dt',
      variables: [
        { symbol: 'i(t)', meaning: 'Instantaneous Current', unit: 'Amperes (A)' },
        { symbol: 'dQ', meaning: 'Differential Electric Charge Transferred', unit: 'Coulombs (C)' },
        { symbol: 'dt', meaning: 'Differential Time Interval', unit: 'Seconds (s)' }
      ],
      workedSubstitution: 'Q(t) = 4t^2 + 2t mC => i(t) = d/dt(4t^2 + 2t) = 8t + 2 mA. At t = 3s: i(3) = 8(3) + 2 = 26.0 mA',
      result: '26.0 mA',
      calculatorFormulaId: 'current_derivative'
    },
    {
      id: 'eq-average-current',
      name: 'Average Current for Steady Flow',
      latex: 'I_{\\text{avg}} = \\frac{\\Delta Q}{\\Delta t} = \\frac{Q}{t}',
      plain: 'I_avg = Q / t',
      variables: [
        { symbol: 'I_{\\text{avg}}', meaning: 'Average Electric Current', unit: 'Amperes (A)' },
        { symbol: 'Q', meaning: 'Total Charge Transferred', unit: 'Coulombs (C)' },
        { symbol: 't', meaning: 'Total Elapsed Time', unit: 'Seconds (s)' }
      ],
      workedSubstitution: 'Q = 15.0 C, t = 5.0 s => I_avg = 15.0 C / 5.0 s = 3.00 Amperes',
      result: '3.00 A',
      calculatorFormulaId: 'current_average'
    }
  ],
  derivationSteps: [
    'Define electric charge transferred through a conductor cross-section between time t and t + Delta_t as Delta_Q.',
    'Form the average rate of charge flow: I_avg = Delta_Q / Delta_t.',
    'Take the calculus limit as Delta_t approaches 0: i(t) = lim_{Delta_t -> 0} (Delta_Q / Delta_t) = dQ/dt.',
    'If current is steady DC (constant with respect to time), dQ/dt = Delta_Q / Delta_t = Q / t.'
  ],
  assumptions: [
    'Quasi-static circuit regime (circuit physical dimensions much smaller than signal wavelength).',
    'Conductor carries no net space charge accumulation along its length (charge neutrality holds).'
  ],
  workedExample: {
    problemStatement: 'The charge entering the positive terminal of an electronic flash unit capacitor is described by the equation q(t) = 15.0 · (1 - e⁻²⁰ᵗ) millicoulombs (mC), where t is in seconds.\n(a) Derive the mathematical expression for the instantaneous charging current i(t).\n(b) Calculate the initial current at t = 0 s.\n(c) Calculate the instantaneous current at t = 50.0 ms (0.050 s).\n(d) Calculate the total charge accumulated after a long time (t → ∞).',
    givenValues: {
      'Charge Function q(t)': '15.0 * (1 - exp(-20*t)) mC',
      'Time Point 1': 't = 0 s',
      'Time Point 2': 't = 0.050 s (50 ms)'
    },
    stepByStepSolution: [
      'Step 1: Differentiate q(t) with respect to t: i(t) = dq/dt = d/dt [15.0 - 15.0 * exp(-20*t)] = 0 - 15.0 * (-20) * exp(-20*t) = 300.0 * exp(-20*t) mA = 0.300 * exp(-20*t) Amperes.',
      'Step 2: Evaluate at t = 0 s: i(0) = 300.0 * exp(0) = 300.0 mA (0.300 A).',
      'Step 3: Evaluate at t = 0.050 s: i(0.050) = 300.0 * exp(-20 * 0.050) = 300.0 * exp(-1.0) = 300.0 * 0.36788 = 110.36 mA.',
      'Step 4: Evaluate total charge as t -> ∞: q(∞) = 15.0 * (1 - 0) = 15.0 mC.'
    ],
    finalAnswer: 'i(t) = 300·e⁻²⁰ᵗ mA; Initial Current i(0) = 300 mA; Current at 50ms = 110.4 mA; Final Charge = 15.0 mC'
  },
  circuitDiagram: {
    title: 'Conventional Current vs Physical Electron Flow in a Closed Circuit',
    circuitId: 'ch2-current-conventions',
    type: 'SCHEMATIC',
    asciiDiagram: `             CONVENTIONAL CURRENT I  ======> (Clockwise: + to -)
            +--------------------------------------------------+
            |                                                  |
          +---+                                              +---+
          | + |  DC Power Source                             |   |
          |   |  (Battery V_s)                               | R |  Load Resistor
          | - |                                              |   |  (Dissipates P = I^2*R)
          +---+                                              +---+
            |                                                  |
            +--------------------------------------------------+
             PHYSICAL ELECTRON FLOW e- <====== (Counter-Clockwise: - to +)`,
    diagramExplanation: {
      whatItRepresents: 'Closed DC circuit illustrating the exact relationship between conventional current direction and physical electron drift.',
      keyParts: ['DC Voltage Source (+ and - terminals)', 'Conductor Wire Loop', 'Load Resistor', 'Opposing Direction Arrows'],
      signalRelationships: 'Conventional current leaves positive terminal (+) and enters negative terminal (-). Electrons physically drift out of negative terminal (-) toward positive terminal (+).',
      whatToNotice: 'Both representations yield identical mathematical and physical results for voltage drops, power dissipation, and magnetic fields.',
      commonMistake: 'Worrying that conventional current being "backwards" from electron flow will invalidate circuit calculations (it does not; standard engineering conventions are 100% self-consistent).'
    }
  },
  visuals: [
    {
      id: "ch2-electric-current-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Measuring current without cutting the wire",
      caption: "A clamp meter reads current by sensing the magnetic field around a conductor — no need to break the circuit. Current is the first quantity an engineer reaches for when a board misbehaves, because it reveals what the circuit is actually doing.",
      photo: {
        src: "/photos/ch2-l02-clamp-meter.jpg",
        alt: "Measuring current without cutting the wire",
        fileName: "Clamp-on ammeter.jpg",
        credit: "K. Krallis SV1XV",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Clamp-on_ammeter.jpg",
      },
    },
    {
      id: "ch2-electric-current-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Current is a rate of flow",
      caption: "Fix a cross-section of wire and count charge per second: that rate is the current. Half a coulomb passing in a quarter of a second is a current of two amperes — the ampere is defined by flow, not by how much charge exists.",
      primary: true,
      diagramId: "ch2-d-current-cross-section",
    },
    {
      id: "ch2-electric-current-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Two arrows, one circuit",
      caption: "Conventional current leaves the positive terminal; electrons physically drift out of the negative. Both descriptions predict identical voltages, powers and heating, which is why engineering keeps the conventional arrow everywhere.",
      diagramId: "ch2-p-current-directions",
    },
    {
      id: "ch2-electric-current-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Thick copper for serious current",
      caption: "Cut through an EV charging cable and the lesson becomes visible: many square millimetres of copper are needed because charging currents run to tens of amperes. Conductor size is chosen by the current it must carry.",
      photo: {
        src: "/photos/ch2-l02-ev-cable.jpg",
        alt: "Thick copper for serious current",
        fileName: "Cross-cut of an electric vehicle charging cable.jpg",
        credit: "Votpuske",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Cross-cut_of_an_electric_vehicle_charging_cable.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Measuring In-Circuit Current: Unlike voltage (which is measured in parallel across two nodes), current MUST be measured in series by breaking the circuit path and inserting the ammeter so that all charges pass through the meter shunt resistor.',
    'Ammeter Fuse Protection: Inserting an ammeter in parallel across a power supply creates a dead short circuit across the low-resistance meter shunt (~0.01 Ω), instantly blowing the meter’s internal ceramic fuse or destroying the multimeter.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Turn OFF power to the test circuit before touching wires.',
      'Plug the red DMM lead into the 10A or mA current jack, and black lead into COM.',
      'Set the DMM dial to DC Current (A or mA).',
      'Physically break the circuit branch at the measurement point.',
      'Connect the red probe to the positive (upstream) broken wire and black probe to the downstream load wire.',
      'Turn ON circuit power and read the displayed current in mA or Amperes.'
    ],
    expectedReading: 'Stable DC current reading matching theoretical calculation (e.g. 25.0 mA).',
    safetyPrecautions: ['NEVER connect DMM leads set to Current mode in parallel across a voltage source; doing so causes a dead short circuit!']
  },
  commonMisconceptions: [
    {
      misconception: 'Current is consumed or used up as it flows through a load resistor.',
      scientificReality: 'Current entering any series component exactly equals the current exiting it (I_in = I_out). Energy is dissipated as heat, but every single electron that enters one terminal leaves the other terminal.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Digital Multimeter reads 0.000 mA on all current ranges even when the circuit is visibly operating',
      probableCause: 'Blown internal DMM current fuse caused by a previous accidental parallel voltage measurement',
      diagnosticCheck: 'Switch meter to resistance mode; measure resistance between COM and the mA input jack; an open reading indicates a blown fuse',
      remedy: 'Open multimeter battery/fuse compartment and replace the blown fast-acting ceramic fuse with an identical rated fuse (e.g. 500mA 1000V FF)'
    }
  ],
  hardwareApplication: 'Current sense resistors (shunts), high-side current monitoring ICs (INA219), PCB trace ampacity design, and fuse selection.',
  practiceQuestions: [
    {
      id: 'q-ch2-2',
      question: 'A digital clock signal switches charge into a parasitic trace capacitance according to Q(t) = (2.5 × 10⁻¹²) · sin(2π · 10⁶ · t) Coulombs. What is the peak instantaneous current i_peak flowing into the trace?',
      options: [
        'i_peak = 2.5 µA',
        'i_peak = 15.7 µA (1.57 × 10⁻⁵ A)',
        'i_peak = 2.5 mA',
        'i_peak = 0.0 A'
      ],
      correctOptionIndex: 1,
      explanation: 'Differentiating Q(t): i(t) = dQ/dt = (2.5 × 10⁻¹²) · (2π × 10⁶) · cos(2π · 10⁶ · t) = 1.5708 × 10⁻⁵ · cos(ωt) Amperes. Peak current is 15.71 µA.',
      hint: 'Apply the derivative chain rule: d/dt [sin(ωt)] = ω · cos(ωt).',
      punjabiExplanation: 'ਕਰੰਟ $i(t) = dQ/dt$ ਹੁੰਦਾ ਹੈ। ਡੈਰੀਵੇਟਿਵ ਲੈਣ \'ਤੇ: $i(t) = 2.5 \\times 10^{-12} \\times (2\\pi \\times 10^6) \\cdot \\cos(\\omega t) = 15.7\\,\\mu\\text{A}$ ਪੀਕ ਕਰੰਟ ਬਣਦਾ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain the mathematical and physical distinction between instantaneous current i(t) = dQ/dt and average current I_avg = ΔQ/Δt, and describe how to measure current safely with a DMM.',
    rubricCriteria: [
      'Defines instantaneous current as the exact derivative (time rate) of charge flow at a specific instant, while average current is total charge transferred divided by elapsed time.',
      'Explains that for non-constant waveforms (pulses, AC, exponential capacitor charging), i(t) varies continuously, whereas I_avg gives the net DC equivalent.',
      'Describes the correct procedure for measuring current: circuit must be unpowered, branch physically broken, DMM inserted in series, and never connected in parallel across a voltage source.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage',
      pageNumber: 35,
      sectionTitle: '2.3 Current and the Ampere'
    }
  ],
  punjabiSummary: 'ਇਲੈਕਟ੍ਰਿਕ ਕਰੰਟ ($I$) ਚਾਰਜ ਦੇ ਵਹਿਣ ਦੀ ਦਰ ਹੈ: $I = dQ/dt$, ਜਿਸਦੀ ਇਕਾਈ ਐਂਪੀਅਰ (Ampere, A = C/s) ਹੈ। ਸਰਕਟਾਂ ਵਿੱਚ ਅਸੀਂ ਕਨਵੈਨਸ਼ਨਲ ਕਰੰਟ (ਪਾਜ਼ਿਟਿਵ ਤੋਂ ਨੈਗੇਟਿਵ) ਮੰਨਦੇ ਹਾਂ, ਜਦਕਿ ਅਸਲ ਇਲੈਕਟ੍ਰੌਨ ਨੈਗੇਟਿਵ ਤੋਂ ਪਾਜ਼ਿਟਿਵ ਵੱਲ ਦੌੜਦੇ ਹਨ। ਕਰੰਟ ਮਾਪਣ ਲਈ ਮਲਟੀਮੀਟਰ ਨੂੰ ਹਮੇਸ਼ਾ ਸਰਕਟ ਦੇ ਲੜੀਵਾਰ (Series) ਵਿੱਚ ਲਗਾਇਆ ਜਾਂਦਾ ਹੈ।'
};
