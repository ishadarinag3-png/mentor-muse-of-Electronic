import { CurriculumLesson } from '../../types';

export const LESSON_20_ALL_QUANTITIES_TOGETHER: CurriculumLesson = {
  id: 'ch2-all-quantities-together',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Unified Electrical Circuit Synthesis: The Complete Energy Chain from Charge to Heat',
  shortDescription: 'Synthesize all 6 fundamental quantities: trace charge Q -> current I -> voltage V -> resistance R -> power P -> energy W -> Joule thermal heat in a complete real-world DC power system.',
  estimatedMinutes: 32,
  learningObjectives: [
    'Synthesize the complete physical cause-and-effect chain: Charge separation (Q) → Potential Difference (V) → Drift Current (I) → Material Opposition (R) → Rate of Energy Transfer (P) → Cumulative Work (W) → Phonon Thermal Dissipation (Q_thermal).',
    'Perform end-to-end mathematical analysis of a complete real-world DC circuit containing battery internal resistance (R_int), wire lead resistance (R_wire), and variable load resistance (R_load).',
    'Calculate source EMF, terminal voltage V_term, load voltage V_load, circuit current, power distribution, energy balance, and component temperature rise simultaneously.',
    'Verify conservation of energy and power across every physical stage of the circuit.',
    'Evaluate overall electrical power transfer efficiency: \\eta = P_{\\text{load}} / P_{\\text{total}}.'
  ],
  prerequisites: [
    'ch2-charge-circuit-quantity',
    'ch2-electric-current',
    'ch2-voltage-energy-per-charge',
    'ch2-electromotive-force',
    'ch2-electrical-energy',
    'ch2-power',
    'ch2-joule-heating',
    'ch2-resistance-physical-foundation'
  ],
  whyItMatters: 'In real-world engineering, electrical quantities never exist in isolation. Designing a battery-powered IoT device, an electric vehicle powertrain, or a smartphone power management IC requires calculating how chemical energy converts to electrical charge movement, distributes across parasitic resistances, delivers power to loads, and dissipates heat into enclosures.',
  intuitionAnalogy: 'Think of an entire electrical system like a closed-loop ski resort: The ski lift (Battery EMF) takes skiers (Coulombs of Charge) from the bottom of the mountain and lifts them to the top peak, giving each skier gravitational potential energy (Voltage = Joules/Coulomb). The skiers ski down the mountain at a rate of 100 skiers per minute (Current = Amperes). The narrow, bumpy ski trails represent Resistance: friction with the snow converts their potential energy into heat and sound (Power = Watts). The total vertical feet skied over the whole day represents Energy (Joules or kWh), and the melting snow represents Joule Heating. Energy is never lost; it simply flows through this complete loop.',
  microscopicPhysics: 'The complete physical process unfolds across 6 interconnected stages:\n1. Chemical / Non-Electrostatic Work: Inside the battery, chemical redox reactions transport electrons against the Coulomb field from cathode to anode, establishing open-circuit EMF (for this discharging cell the cathode is the positive terminal and the anode the negative terminal, exactly as Lesson 8 names them; the labels swap roles during charging) (\\mathcal{E} = \\oint \\vec{f}_s \\cdot d\\vec{l}).\n2. Electric Field Establishment: Charge accumulation at the terminals launches an electromagnetic Poynting flux along the conductors at light speed (~0.7c), setting up a surface-charge gradient and an internal electric field \\vec{E}.\n3. Charge Carrier Motion: The electric field exerts Lorentz force \\vec{F} = -e\\vec{E} on free electrons, accelerating them into a slow net drift velocity v_d = \\mu E (producing current density \\vec{J} = -n e \\vec{v}_d).\n4. Lattice Collisions & Resistance: Electrons collide with vibrating lattice ions every \\tau \\approx 2.5 \\times 10^{-14} s, transferring kinetic energy to acoustic phonons (Joule heating rate p = \\vec{J} \\cdot \\vec{E}).\n5. Power Flow & Poynting Vector: Energy flows through the electromagnetic field outside the wires (\\vec{S} = \\vec{E} \\times \\vec{H}) and enters the component surface.\n6. Thermal Dissipation: Phonon vibrations increase lattice kinetic temperature, which conducts to the component package and radiates/convects into ambient air (\\Delta T = P \\cdot R_{\\theta JA}).',
  formalDefinition: 'Unified circuit synthesis is the comprehensive analysis of a closed lumped electrical network, relating charge transport (Q = \\int I dt), potential drops (\\sum V = 0), power dissipation (\\sum P = 0), and energy conservation (W_{\\text{chem}} = W_{\\text{load}} + W_{\\text{loss}}).',
  coreTheory: 'The Master Equations of the DC Energy Chain:\n1. Charge & Current:\n   q(t) = \\int_{0}^{t} i(\\tau) d\\tau, \\quad i(t) = \\frac{dq}{dt}\n2. Circuit Current in a Real Loop:\n   I = \\frac{\\mathcal{E}}{R_{\\text{int}} + R_{\\text{wire}} + R_{\\text{load}}}\n3. Terminal Voltage of Source:\n   V_{\\text{term}} = \\mathcal{E} - I \\cdot R_{\\text{int}}\n4. Load Voltage:\n   V_{\\text{load}} = I \\cdot R_{\\text{load}} = V_{\\text{term}} - I \\cdot R_{\\text{wire}}\n5. Power Balance (Tellegen’s Theorem):\n   P_{\\text{source}} = \\mathcal{E} \\cdot I = I^2 R_{\\text{int}} + I^2 R_{\\text{wire}} + I^2 R_{\\text{load}} = P_{\\text{int}} + P_{\\text{wire}} + P_{\\text{load}}\n6. Electrical Energy Transferred over time t:\n   W_{\\text{total}} = P_{\\text{source}} \\cdot t = (P_{\\text{int}} + P_{\\text{wire}} + P_{\\text{load}}) \\cdot t\n7. System Energy Efficiency:\n   \\eta = \\frac{P_{\\text{load}}}{P_{\\text{source}}} = \\frac{R_{\\text{load}}}{R_{\\text{int}} + R_{\\text{wire}} + R_{\\text{load}}} \\times 100\\%\n8. Steady-State Temperature Rise:\n   T_{\\text{load}} = T_{\\text{ambient}} + P_{\\text{load}} \\cdot R_{\\theta JA}.',
  mathematicalModel: [
    {
      id: 'eq-system-current',
      name: 'Total Circuit Loop Current',
      latex: 'I = \\frac{\\mathcal{E}}{R_{\\text{total}}} = \\frac{\\mathcal{E}}{R_{\\text{int}} + 2 R_{\\text{wire}} + R_{\\text{load}}}',
      plain: 'I = EMF / (R_int + 2*R_wire + R_load)',
      variables: [
        { symbol: '\\mathcal{E}', meaning: 'Battery Open-Circuit EMF', unit: 'Volts (V)' },
        { symbol: 'R_{\\text{int}}', meaning: 'Internal Battery Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_{\\text{wire}}', meaning: 'Single Wire Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_{\\text{load}}', meaning: 'Load Resistor Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'EMF = 12.6 V, R_int = 0.05 Ω, 2*R_wire = 0.15 Ω, R_load = 4.00 Ω => I = 12.6 / (0.05 + 0.15 + 4.00) = 12.6 / 4.20 = 3.00 A',
      result: '3.00 A',
      calculatorFormulaId: 'loop_current'
    },
    {
      id: 'eq-system-efficiency',
      name: 'Power Transfer Efficiency',
      latex: '\\eta = \\frac{P_{\\text{load}}}{P_{\\text{source}}} \\times 100\\%',
      plain: 'eta = (P_load / P_source) * 100%',
      variables: [
        { symbol: '\\eta', meaning: 'System Efficiency', unit: 'Percent (%)' },
        { symbol: 'P_{\\text{load}}', meaning: 'Useful Load Power', unit: 'Watts (W)' },
        { symbol: 'P_{\\text{source}}', meaning: 'Total Power Generated by Chemical EMF', unit: 'Watts (W)' }
      ],
      workedSubstitution: 'P_load = 36.0 W, P_source = 37.8 W => eta = (36.0 / 37.8) * 100% = 95.24%',
      result: '95.2%'
    }
  ],
  derivationSteps: [
    'Apply Kirchhoff’s Voltage Law (KVL) around the complete physical loop:',
    '\\mathcal{E} - I·R_int - I·R_wire,out - I·R_load - I·R_wire,ret = 0.',
    'Factor out current: \\mathcal{E} - I · (R_int + 2·R_wire + R_load) = 0 => I = \\mathcal{E} / R_total.',
    'Multiply entire equation by current I to obtain the Instantaneous Power Balance:',
    '\\mathcal{E}·I = I²·R_int + 2·I²·R_wire + I²·R_load.',
    'Integrate with respect to time t: W_source = W_int + W_wire + W_load (Total Energy Conserved).'
  ],
  assumptions: [
    'Steady DC operation.',
    'Constant temperature during analysis (or isothermal operating point).'
  ],
  workedExample: {
    problemStatement: 'A 12.0 V Lead-Acid battery (EMF \\mathcal{E} = 12.80 V, internal resistance R_int = 0.040 Ω) powers a 12V 60W automotive halogen fog lamp (hot load resistance R_load = 2.40 Ω — the hot resistance a 60 W rating at 12 V implies: R = V²/P = 144/60 = 2.40 Ω) located at the front bumper through a 4.0-meter wire harness (round-trip wire resistance R_wire,total = 0.160 Ω). The lamp runs continuously for 2.0 hours (7,200 seconds) in an ambient temperature of T_A = 25.0°C. The lamp has a thermal resistance R_θ = 2.2 °C/W.\n(a) Calculate total loop resistance R_total and circuit current I.\n(b) Calculate terminal voltage V_term and actual load voltage V_load across the lamp.\n(c) Calculate total electrical charge Q transported out of the battery in Coulombs and Ampere-hours (Ah).\n(d) Calculate power generated by the chemical EMF, power lost in battery internal resistance, power lost in wiring, and useful power delivered to the lamp.\n(e) Calculate total electrical energy consumed from the battery in Joules and Watt-hours (Wh).\n(f) Calculate the steady-state operating temperature T_lamp of the halogen bulb housing.',
    givenValues: {
      'Battery EMF (E)': '12.80 V',
      'Battery Internal Resistance (R_int)': '0.040 Ω',
      'Round-Trip Wire Resistance (R_wire)': '0.160 Ω',
      'Lamp Resistance (R_load)': '2.40 Ω',
      'Operating Duration (t)': '2.0 hours = 7,200 s',
      'Ambient Temp (T_A)': '25.0 °C',
      'Thermal Resistance (R_θ)': '2.2 °C/W'
    },
    stepByStepSolution: [
      'Step 1: Calculate total loop resistance: R_total = R_int + R_wire + R_load = 0.040 + 0.160 + 2.40 = 2.60 Ω.',
      'Step 2: Calculate circuit current: I = E / R_total = 12.80 V / 2.60 Ω = 4.923 Amperes.',
      'Step 3: Calculate voltages:\n  - Battery Terminal Voltage: V_term = E - I * R_int = 12.80 - (4.923 * 0.040) = 12.80 - 0.197 = 12.603 V\n  - Lamp Load Voltage: V_load = I * R_load = 4.923 A * 2.40 Ω = 11.815 V\n  - Wire Voltage Drop: V_wire = I * R_wire = 4.923 A * 0.160 Ω = 0.788 V\n  - Check KVL: 12.80 V = 0.197 V (internal) + 0.788 V (wire) + 11.815 V (load) = 12.80 V (Exact!).',
      'Step 4: Calculate total charge transported:\n  - Q = I * t = 4.923 A * 7,200 s = 35,446 Coulombs\n  - Q_Ah = 4.923 A * 2.0 h = 9.846 Ah.',
      'Step 5: Calculate power distribution:\n  - P_source = E * I = 12.80 V * 4.923 A = 63.014 Watts\n  - P_int = I² * R_int = (4.923)² * 0.040 = 0.969 Watts\n  - P_wire = I² * R_wire = (4.923)² * 0.160 = 3.878 Watts\n  - P_load = I² * R_load = (4.923)² * 2.40 = 58.167 Watts\n  - Verify sum: 0.969 + 3.878 + 58.167 = 63.014 Watts.',
      'Step 6: Calculate total energy consumed:\n  - W_total = P_source * t = 63.014 W * 7,200 s = 453,700 Joules (453.7 kJ)\n  - W_Wh = 63.014 W * 2.0 h = 126.03 Wh.',
      'Step 7: Calculate bulb housing steady-state temperature:\n  - ΔT = P_load * R_θ = 58.167 W * 2.2 °C/W = 127.97 °C\n  - T_lamp = T_A + ΔT = 25.0 + 128.0 = 153.0 °C.'
    ],
    finalAnswer: 'Loop Current I = 4.92 A; Load Voltage = 11.82 V; Charge Transported = 35,446 C (9.85 Ah); Total Energy = 453.7 kJ (126 Wh); Bulb Housing Temperature = 153.0 °C'
  },
  circuitDiagram: {
    title: 'Complete Real-World DC Energy Flow and Loss Distribution',
    circuitId: 'ch2-complete-energy-flow',
    type: 'SCHEMATIC',
    asciiDiagram: `  +----------------- BATTERY (12.80V) -----------------+
  |                                                    |
  |  [ Chemical EMF: 12.80V ]                          |
  |     P_chem = 63.01 W                               |
  |           |                                        |
  |      [ R_int: 0.040 Ω ] (P_loss = 0.97 W)          |
  |           |                                        |
  +--------( Terminal: 12.60V )------------------------+
              |
              |====> Current I = 4.92 A ===>
              |
           [ R_wire1: 0.080 Ω ] (P_loss = 1.94 W)
              |
        ( V_load = 11.82V )
              |
           +------------------------------------------+
           | LAMP LOAD: R_load = 2.40 Ω               |
           | P_load = 58.17 W                         |
           | Housing Temp T = 153.0°C                 |
           +------------------------------------------+
              |
           [ R_wire2: 0.080 Ω ] (P_loss = 1.94 W)
              |
              |<==== Return Current I = 4.92 A <===
              |
  +--------( Terminal: Ground 0V )---------------------+`,
    diagramExplanation: {
      whatItRepresents: 'End-to-end schematic of a real DC circuit tracking energy generation, parasitic wiring/internal losses, load delivery, and thermal dissipation.',
      keyParts: ['Chemical EMF Source (63.0 W)', 'Battery Internal Resistance Loss (0.97 W)', 'Wiring Harness Losses (3.88 W)', 'Useful Halogen Lamp Load (58.17 W)'],
      signalRelationships: 'Total power generated by battery chemical EMF (63.01 W) equals the exact sum of internal heat (0.97 W) + wire heat (3.88 W) + lamp output (58.17 W).',
      whatToNotice: 'The lamp receives 11.82 V rather than 12.80 V due to cumulative IR drops across internal resistance and wiring harness.',
      commonMistake: 'Treating a battery as an ideal voltage source that outputs fixed voltage regardless of load current.'
    }
  },
  visuals: [
    {
      id: "ch2-all-quantities-together-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "All quantities at landscape scale",
      caption: "The Three Gorges Dam converts the energy of falling water into electrical energy for a region. Yet the same chain from this chapter — charge, current, voltage, power, energy — describes it completely. Scale changes; the quantities do not.",
      photo: {
        src: "/photos/ch2-l20-dam.jpg",
        alt: "All quantities at landscape scale",
        fileName: "ThreeGorgesDam-China2009.jpg",
        credit: "Le Grand Portage (source file); Rehman (derivative work)",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:ThreeGorgesDam-China2009.jpg",
      },
    },
    {
      id: "ch2-all-quantities-together-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The complete chain on one page",
      caption: "Charge divided by time is current; current times voltage is power; power times time is energy; energy in a resistor becomes heat. Five boxes and three arrows contain nearly every formula in Chapter 2.",
      primary: true,
      diagramId: "ch2-d-energy-chain-map",
    },
    {
      id: "ch2-all-quantities-together-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Ride one coulomb through the chain",
      caption: "Follow a single coulomb: the battery loads it with 12 J, the wire takes nothing, the lamp unloads 9 J, the motor 3 J, and it returns empty to be loaded again. Charge circulates forever; energy makes a one-way trip.",
      diagramId: "ch2-p-coulomb-journey",
    },
    {
      id: "ch2-all-quantities-together-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "The inverter: chain manager of a solar plant",
      caption: "A photovoltaic station's inverter juggles the whole chain at once — DC current from the panels, AC voltage for the grid, power tracked every second, energy totalled every day. It is this lesson's map, built as a product.",
      photo: {
        src: "/photos/ch2-l20-inverter.jpg",
        alt: "The inverter: chain manager of a solar plant",
        fileName: "Suzu Photovoltaic Power Station Inverter.jpg",
        credit: "Qurren",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Suzu_Photovoltaic_Power_Station_Inverter.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Automotive Battery Cranking Drop: When an automobile starter motor draws 250 A from a battery with R_int = 0.02 Ω, the terminal voltage drops from 12.6 V down to V_term = 12.6 - (250 × 0.02) = 7.6 V. All vehicle electronics must be designed to withstand this cold-crank voltage dip without rebooting.',
    'Solar Photovoltaic Maximum Power Point (MPPT): Solar arrays balance voltage and current dynamically. An MPPT charge controller continuously adjusts load resistance to match the internal impedance of the solar panel, maximizing energy harvest (P = V · I).'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Measure battery open-circuit voltage with no load: V_oc = 12.80 V (= EMF).',
      'Connect load resistor and measure loaded terminal voltage: V_term = 12.60 V.',
      'Measure load voltage directly at component pins: V_load = 11.82 V.',
      'Measure loop current using clamp meter: I = 4.92 A.',
      'Calculate battery internal resistance: R_int = (V_oc - V_term) / I = (12.80 - 12.60) / 4.92 = 0.0407 Ω.',
      'Calculate total wire resistance: R_wire = (V_term - V_load) / I = (12.60 - 11.82) / 4.92 = 0.1585 Ω.'
    ],
    expectedReading: 'Voltages and currents satisfy KVL and Ohm’s Law across all loop elements.',
    safetyPrecautions: ['High current draw causes wires and resistors to heat up rapidly; avoid contact with hot surfaces.']
  },
  commonMisconceptions: [
    {
      misconception: 'A 12V 100Ah battery can deliver 100 Amps at 12.0 Volts for 1 hour without any internal losses.',
      scientificReality: 'Drawing 100A causes substantial internal voltage drop (V_drop = 100A × R_int) and internal Joule heating (P = 100² × R_int = 10,000 × R_int Watts), significantly reducing terminal voltage, usable capacity (Peukert’s Law), and energy efficiency.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Car audio amplifier shuts down with "Low Voltage Protection" fault when bass hits hard, even though battery voltage reads 12.6V at rest',
      probableCause: 'High transient current (80A) causes large IR voltage drop across thin 10 AWG power cables and loose fuse holder, dropping amplifier input to < 10.0V',
      diagnosticCheck: 'Connect DMM min/max capture to amplifier 12V and GND terminals; record minimum voltage during heavy bass note',
      remedy: 'Upgrade power wiring to 4 AWG or 0 AWG pure copper cable, replace AGU fuse holder with ANL fuse block, and clean chassis ground'
    }
  ],
  hardwareApplication: 'Battery energy storage system (BESS) sizing, electric vehicle power budgeting, and power distribution network (PDN) design.',
  practiceQuestions: [
    {
      id: 'q-ch2-20',
      question: 'A 24.0 V DC power supply delivers 5.0 A to a heating element through wires having a total resistance of 0.20 Ω. If the load operates for 10 minutes (600 seconds), how much total energy is dissipated as heat in the wiring alone?',
      options: [
        'W_wire = 3,000 Joules (3.0 kJ)',
        'W_wire = 120 Joules',
        'W_wire = 5.0 Joules',
        'W_wire = 72,000 Joules'
      ],
      correctOptionIndex: 0,
      explanation: 'Power in wiring: P_wire = I² · R_wire = (5.0 A)² · (0.20 Ω) = 25 · 0.20 = 5.0 Watts. Energy in 600 s: W_wire = P_wire · t = 5.0 W · 600 s = 3,000 Joules (3.0 kJ).',
      hint: 'First find wire power with P = I²R, then multiply by time in seconds.',
      punjabiExplanation: 'ਤਾਰਾਂ ਵਿੱਚ ਪਾਵਰ $P = I^2 R = 5^2 \\times 0.20 = 5.0\\text{ W}$ ਹੈ। 10 ਮਿੰਟ (600 ਸਕਿੰਟ) ਵਿੱਚ ਖਪਤ ਹੋਈ ਐਨਰਜੀ $W = P \\times t = 5.0 \\times 600 = 3,000\\text{ Joules (3.0 kJ)}$ ਹੋਵੇਗੀ।'
    }
  ],
  masteryCheck: {
    prompt: 'Trace the complete physical chain of an electrical circuit from chemical charge separation in a battery to Joule heating in a load resistor. Formulate the conservation of power equation for a real circuit including internal and wire resistance.',
    rubricCriteria: [
      'Traces physical cause-and-effect: Chemical redox EMF moves charge Q -> establishes potential difference V -> drives drift current I through wire R -> transfers power P -> converts to cumulative work W -> dissipates as phonon heat Q_thermal.',
      'Formulates power conservation: P_chem = P_internal_loss + P_wire_loss + P_load_useful.',
      'Demonstrates that terminal voltage V_term = EMF - I·R_int and load voltage V_load = V_term - I·R_wire.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage & Chapter 3: Resistance',
      pageNumber: 88,
      sectionTitle: '3.7 Complete Circuit Power and Energy Balance'
    }
  ],
  punjabiSummary: 'ਇੱਕ ਅਸਲ ਸਰਕਟ ਵਿੱਚ ਕੁੱਲ ਐਨਰਜੀ ਚੇਨ: ਬੈਟਰੀ ਦੀ ਕੈਮੀਕਲ EMF ($E$) ਚਾਰਜ ($Q$) ਨੂੰ ਧੱਕਦੀ ਹੈ -> ਸਰਕਟ ਵਿੱਚ ਕਰੰਟ ($I$) ਚੱਲਦਾ ਹੈ -> ਤਾਰਾਂ ਅਤੇ ਅੰਦਰੂਨੀ ਰਜਿਸਟੈਂਸ ($R_{\\text{int}}, R_{\\text{wire}}$) ਵਿੱਚ ਵੋਲਟੇਜ ਡਰਾਪ ($IR$) ਹੁੰਦਾ ਹੈ -> ਲੋਡ ਨੂੰ ਸ਼ੁੱਧ ਪਾਵਰ ($P_{\\text{load}} = V_{\\text{load}} I$) ਮਿਲਦੀ ਹੈ -> ਸਾਰੀ ਪਾਵਰ ਗਰਮੀ (ਜੂਲ ਹੀਟਿੰਗ) ਵਿੱਚ ਬਦਲਦੀ ਹੈ। ਊਰਜਾ ਹਮੇਸ਼ਾ ਸੰਭਾਲੀ ਰਹਿੰਦੀ ਹੈ ($P_{\\text{source}} = P_{\\text{internal}} + P_{\\text{wire}} + P_{\\text{load}}$)।'
};
