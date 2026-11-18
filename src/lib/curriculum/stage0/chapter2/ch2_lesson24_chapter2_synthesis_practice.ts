import { CurriculumLesson } from '../../types';

export const LESSON_24_CHAPTER2_SYNTHESIS_PRACTICE: CurriculumLesson = {
  id: 'ch2-comprehensive-synthesis-practice',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Chapter 2 Capstone: Comprehensive Quantitative Engineering Synthesis & Diagnostic Mastery',
  shortDescription: 'The definitive synthesis of Chapter 2: solve an integrated electric vehicle DC powertrain engineering challenge combining EMF, IR drops, Joule heating, thermal resistance, and SI dimensional rigor.',
  estimatedMinutes: 35,
  learningObjectives: [
    'Synthesize all 24 topics of Chapter 2 into a single unified engineering workflow.',
    'Solve a multi-stage real-world engineering challenge: electric vehicle battery discharge, harness IR losses, motor driver efficiency, fuse sizing, and thermal equilibrium.',
    'Demonstrate mastery across all 6 core quantities (Q, I, V, R, P, W) and their inter-unit dimensional relationships.',
    'Diagnose complex multi-fault hardware symptoms on a simulated industrial power distribution system.'
  ],
  prerequisites: [
    'ch2-charge-circuit-quantity',
    'ch2-electric-current',
    'ch2-current-density',
    'ch2-voltage-energy-per-charge',
    'ch2-voltage-between-two-points',
    'ch2-electromotive-force',
    'ch2-electrical-energy',
    'ch2-power',
    'ch2-joule-heating',
    'ch2-resistance-physical-foundation',
    'ch2-temperature-and-resistance',
    'ch2-all-quantities-together',
    'ch2-quantitative-relationships'
  ],
  whyItMatters: 'True engineering capability is not measured by solving isolated single-variable textbook equations. It is proven when an engineer can take a complete multi-domain hardware specification and calculate battery runtimes, cable gauges, fuse ratings, thermal heatsink sizes, and efficiency losses simultaneously.',
  intuitionAnalogy: 'Think of this capstone lesson like a flight simulator test for a pilot. In previous lessons, you practiced individual instruments (altimeter, compass, throttle, rudder). Now you are flying a full cross-country flight: takeoff, navigation, managing fuel flow, handling headwinds, and landing safely. Every electrical concept from Chapter 2 operates together in perfect physical harmony.',
  microscopicPhysics: 'In a complete electrical powertrain, microscopic phenomena synchronize across macroscopic boundaries: electrochemical redox reactions inside lithium-ion battery cells pump Coulombs across internal potential gradients; surface charge gradients guide Poynting electromagnetic flux along copper harnesses at ~0.7c; drifting electrons collide with copper and silicon lattices producing acoustic phonons; and macroscopic thermal resistance conducts heat into the atmosphere to maintain thermal equilibrium.',
  formalDefinition: 'Comprehensive electrical circuit synthesis is the simultaneous application of the Fundamental Laws of Electromagnetism, Thermodynamics, and Circuit Theory (Maxwell’s equations, Ohm’s Law, Joule’s Law, Tellegen’s Theorem, and Fourier Heat Conduction) to optimize electrical hardware performance and safety.',
  coreTheory: 'The Chapter 2 Master Engineering Synthesis Protocol:\n1. Electrochemical Source Modeling:\n   \\mathcal{E}_{\\text{pack}} = N_{\\text{series}} \\cdot \\mathcal{E}_{\\text{cell}}, \\quad R_{\\text{int, pack}} = N_{\\text{series}} \\cdot R_{\\text{int, cell}}\n2. Conductor Harness & Geometry Modeling:\n   R_{\\text{cable}} = \\rho_{20} \\cdot [1 + \\alpha(T - 20)] \\cdot \\frac{2 L_{\\text{one-way}}}{A_{\\text{copper}}}\n3. Circuit Current & Terminal Voltages:\n   I_{\\text{loop}} = \\frac{\\mathcal{E}_{\\text{pack}}}{R_{\\text{int, pack}} + R_{\\text{cable}} + R_{\\text{load}}}, \\quad V_{\\text{term}} = \\mathcal{E} - I R_{\\text{int}}, \\quad V_{\\text{load}} = I R_{\\text{load}}\n4. Power Distribution & Tellegen Balance:\n   P_{\\text{source}} = \\mathcal{E}_{\\text{pack}} \\cdot I = P_{\\text{battery, heat}} + P_{\\text{cable, heat}} + P_{\\text{load, useful}}\n5. Thermal Equilibrium & Heatsink Verification:\n   T_{\\text{junction}} = T_{\\text{ambient}} + P_{\\text{dissipated}} \\cdot R_{\\theta JA} \\le T_{\\text{max, safe}}\n6. Fuse Protection Integrity:\n   I^2 t_{\\text{inrush}} < I^2 t_{\\text{fuse, rating}} < I^2 t_{\\text{cable, damage}}\n7. System Energy Efficiency:\n   \\eta = \\frac{P_{\\text{load}}}{P_{\\text{source}}} \\times 100\\%.',
  mathematicalModel: [
    {
      id: 'eq-capstone-system-efficiency',
      name: 'Total Powertrain Energy Efficiency',
      latex: '\\eta_{\\text{system}} = \\frac{P_{\\text{load}}}{P_{\\text{chem}}} = \\frac{V_{\\text{load}} \\cdot I}{\\mathcal{E} \\cdot I} = \\frac{V_{\\text{load}}}{\\mathcal{E}}',
      plain: 'eta = V_load / EMF',
      variables: [
        { symbol: '\\eta', meaning: 'System Efficiency', unit: 'Dimensionless / Percent (%)' },
        { symbol: 'V_{\\text{load}}', meaning: 'Voltage delivered across load terminals', unit: 'Volts (V)' },
        { symbol: '\\mathcal{E}', meaning: 'Total chemical EMF generated by power source', unit: 'Volts (V)' }
      ],
      workedSubstitution: 'V_load = 368.0 V, EMF = 400.0 V => eta = 368.0 / 400.0 = 0.920 = 92.0%',
      result: '92.0%'
    }
  ],
  derivationSteps: [
    'Define complete physical loop with source EMF, internal resistance, cable resistance, and motor inverter load.',
    'Express loop current via Ohm-KVL: I = E / (R_int + R_cable + R_load).',
    'Calculate power balance: P_total = E · I = I²(R_int + R_cable + R_load).',
    'Calculate component temperature rises using Thermal Ohm’s Law: ΔT_k = P_k · R_θ,k.',
    'Verify that fuse I²t clearing energy trips before cable reaches insulation smoke temperature.'
  ],
  assumptions: [
    'Coupled electro-thermal steady-state equilibrium.',
    'Linear temperature coefficients across operating range.'
  ],
  workedExample: {
    problemStatement: 'CAPSTONE MULTI-STAGE ENGINEERING CHALLENGE:\nAn electric delivery van powertrain consists of a 400.0 V Lithium-ion battery pack (EMF \\mathcal{E} = 400.0 V, internal resistance R_int = 0.080 Ω). The battery connects to the traction inverter (motor load R_motor = 1.920 Ω) through a 10.0-meter run of AWG 2 copper cable (round-trip length L = 20.0 m, cross-sectional area A = 33.6 mm² = 3.36 × 10⁻⁵ m², copper ρ_20 = 1.724 × 10⁻⁸ Ω·m, α_20 = 0.00393 /°C). Ambient temperature is T_A = 30.0°C.\n(a) Calculate the cold cable resistance at 20°C and adjusted resistance at 30°C ambient.\n(b) Calculate the total loop current I drawn during acceleration.\n(c) Calculate battery terminal voltage V_term and inverter load voltage V_motor.\n(d) Calculate power generated by battery EMF, power lost in battery internal resistance, power lost in cable, and useful mechanical traction power delivered to the inverter.\n(e) Verify Tellegen’s power conservation theorem.\n(f) If the battery pack is rated for 75.0 kWh total energy, calculate continuous run time at this acceleration power and total charge delivered in Coulombs and Ampere-hours (Ah).\n(g) If the whole 20.0 m cable run has a thermal resistance to ambient of R_θ = 0.090 °C/W (the thermal resistance of the entire run, not of one metre), calculate the steady-state operating temperature of the copper cable.',
    givenValues: {
      'Battery EMF': '400.0 V',
      'Battery R_int': '0.080 Ω',
      'Motor R_load': '1.920 Ω',
      'Cable Length': '20.0 m round-trip',
      'Cable Area': '3.36 x 10^-5 m²',
      'Ambient Temp': '30.0 °C',
      'Battery Capacity': '75.0 kWh',
      'Cable R_θ': '0.090 °C/W (whole 20.0 m run)'
    },
    stepByStepSolution: [
      'Step 1: Calculate cable resistance:\n  - R_20 = (1.724 x 10^-8 * 20.0) / (3.36 x 10^-5) = 0.01026 Ω (10.26 mΩ)\n  - At 30°C: R_cable = 0.01026 * [1 + 0.00393 * (30 - 20)] = 0.01026 * 1.0393 = 0.01066 Ω (10.66 mΩ).',
      'Step 2: Calculate total circuit resistance and current:\n  - R_total = R_int + R_cable + R_motor = 0.080 + 0.01066 + 1.920 = 2.0107 Ω\n  - Loop Current: I = 400.0 V / 2.0107 Ω = 198.94 Amperes (~199.0 A).',
      'Step 3: Calculate node voltages:\n  - Terminal Voltage: V_term = 400.0 - (198.94 * 0.080) = 400.0 - 15.92 = 384.08 V\n  - Motor Voltage: V_motor = 198.94 A * 1.920 Ω = 381.96 V\n  - Cable Drop: V_cable = 198.94 A * 0.01066 Ω = 2.12 V\n  - Check KVL: 400.0 V = 15.92 V + 2.12 V + 381.96 V = 400.00 V (Exact!).',
      'Step 4: Calculate power distribution:\n  - P_source = 400.0 V * 198.94 A = 79,576 Watts (79.58 kW)\n  - P_battery_loss = (198.94)² * 0.080 = 3,166 Watts (3.17 kW)\n  - P_cable_loss = (198.94)² * 0.01066 = 422 Watts (0.42 kW)\n  - P_motor = (198.94)² * 1.920 = 75,988 Watts (75.99 kW)\n  - Power Sum: 3,166 + 422 + 75,988 = 79,576 Watts (100% Balanced!).',
      'Step 5: Calculate runtime and charge:\n  - Runtime t = 75.0 kWh / 79.58 kW = 0.9424 hours = 56.5 minutes (3,393 seconds)\n  - Total Charge Q = I * t = 198.94 A * 3,393 s = 675,000 Coulombs\n  - Ampere-Hours = 198.94 A * 0.9424 h = 187.5 Ah.',
      'Step 6: Calculate cable temperature rise:\n  - Cable heat dissipation (whole run) = 422 W (21.1 W/m spread along the 20 m run).\n  - R_θ = 0.090 °C/W is the thermal resistance of the whole 20 m run, so it multiplies the TOTAL dissipated power: ΔT = P_cable * R_θ = 422 W * 0.090 °C/W = 37.98 °C ≈ 38.0 °C.\n  - Cable Surface Temp T_cable = 30.0 + 38.0 = 68.0 °C (Well within 105°C automotive cross-linked polyethylene insulation rating).'
    ],
    finalAnswer: 'Loop Current I = 199.0 A; Motor Power = 76.0 kW; System Efficiency = 95.5%; Battery Runtime = 56.5 minutes (187.5 Ah); Cable Temperature = 68.0 °C'
  },
  circuitDiagram: {
    title: 'Electric Vehicle Powertrain Electro-Thermal System Schematic',
    circuitId: 'ch2-ev-powertrain-capstone',
    type: 'SCHEMATIC',
    asciiDiagram: `  +------------------ 400V LI-ION TRACTION PACK ------------------+
  |                                                               |
  |   [ Electrochemical EMF: E = 400.0 V ]                        |
  |   P_chem = 79.58 kW                                           |
  |         |                                                     |
  |     [ R_int: 0.080 Ω ] ===> Dissipates 3.17 kW (Battery Heat) |
  |         |                                                     |
  +-----( + Terminal: 384.08V )-----------------------------------+
            |
            |====> Current I = 198.94 A ===>
            |
         [ AWG 2 Cable Out: 5.33 mΩ ] ===> Dissipates 211 W
            |
      ( V_inverter = 381.96V )
            |
         +-------------------------------------------------------+
         | TRACTION MOTOR INVERTER (R_load = 1.920 Ω)            |
         | Mechanical Traction Power: P_motor = 75.99 kW         |
         +-------------------------------------------------------+
            |
         [ AWG 2 Cable Return: 5.33 mΩ ] ===> Dissipates 211 W
            |
            |<==== Return Current I = 198.94 A <===
            |
  +-----( - Terminal: 0.0V )--------------------------------------+`,
    diagramExplanation: {
      whatItRepresents: 'System-level schematic of high-voltage EV powertrain integrating battery chemistry, parasitic line losses, inverter loads, and thermal dissipation.',
      keyParts: ['400V High-Voltage Battery Pack', 'Internal Resistance Heat Loss', 'AWG 2 Heavy Conductor Losses', 'Traction Motor Inverter Load'],
      signalRelationships: 'Demonstrates real-world voltage drops: 400.0 V EMF drops to 384.08 V at battery terminals, and drops further to 381.96 V at the inverter input.',
      whatToNotice: 'Over 3.1 kW of power is converted into heat inside the battery pack, proving why liquid battery cooling plates are mandatory in electric vehicles.',
      commonMistake: 'Calculating cable loss using single-wire length rather than full round-trip conductor loop length.'
    }
  },
  visuals: [
    {
      id: "ch2-comprehensive-synthesis-practice-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Capstone hardware: an electric truck motor",
      caption: "The motor and transmission of an electric truck — a single machine that draws on every quantity in this chapter at once. The capstone lesson uses a full EV powertrain to prove the quantities work together, not just separately.",
      photo: {
        src: "/photos/ch2-l24-ev-motor.jpg",
        alt: "Capstone hardware: an electric truck motor",
        fileName: "Electric motor and transmission in a truck.jpg",
        credit: "Foxcorner",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Electric_motor_and_transmission_in_a_truck.jpg",
      },
    },
    {
      id: "ch2-comprehensive-synthesis-practice-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The powertrain as a quantity chain",
      caption: "Battery, inverter, motor, wheels: 400 V of potential, 125 A of current at cruise, 50 kW of power, kilowatt-hours of energy, and resistive heat leaking at every conversion. The whole chapter, drawn as one machine.",
      primary: true,
      diagramId: "ch2-d-ev-powertrain",
    },
    {
      id: "ch2-comprehensive-synthesis-practice-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Following 100 units of energy",
      caption: "Trace a hundred units of battery energy downhill: the inverter keeps 97, the motor 88, the gearbox 85 — the missing 15 units are heat, computed by the same I-squared-R physics as a fuse or a kettle. Efficiency is bookkeeping, and bookkeeping is this chapter.",
      diagramId: "ch2-p-ev-energy-flow",
    },
    {
      id: "ch2-comprehensive-synthesis-practice-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "The 16 kWh reservoir",
      caption: "An electric-car battery pack on display: sixteen kilowatt-hours of stored energy, delivered coulomb by coulomb at hundreds of volts. Every number on its placard — capacity, voltage, energy — is a Chapter 2 quantity.",
      photo: {
        src: "/photos/ch2-l24-ev-battery.jpg",
        alt: "The 16 kWh reservoir",
        fileName: "BLAAFARVEVÆRKET (Cobalt Works Blue pigment factory koboltmalm 1773-1893) museum Modum NORWAY 2025-08-13 NEDRE FARVEMØLLE Glasshuset Utstilt ELBIL-BATTERI Li-ion-pakke 16 kWh mindre eldre type inneholder kobolt electric car battery.jpg",
        credit: "Wolfmann",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:BLAAFARVEV%C3%86RKET_(Cobalt_Works_Blue_pigment_factory_koboltmalm_1773-1893)_museum_Modum_NORWAY_2025-08-13_NEDRE_FARVEM%C3%98LLE_Glasshuset_Utstilt_ELBIL-BATTERI_Li-ion-pakke_16_kWh_mindre_eldre_type_inneholder_kobolt_electric_car_battery.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Liquid Cooling Design in EV Battery Packs: At 200 A current, 3.17 kW of heat is generated inside the battery pack. Without active liquid cooling with ethylene glycol, battery cell temperatures would exceed 60°C within 8 minutes, causing irreversible cell degradation and risk of thermal runaway.',
    'Automotive High-Voltage Interlock Loop (HVIL): High-voltage electric vehicle circuits include a low-voltage safety circuit (HVIL) that instantly opens the main traction pack contactors if a high-voltage connector is unplugged while live, preventing dangerous 400V DC electric arcs.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Connect high-voltage CAT IV rated differential probes to DMM DC Volts mode.',
      'Measure open-circuit pack voltage (EMF = 400.0 V).',
      'Engage traction load and measure loaded battery terminal voltage (V_term = 384.1 V).',
      'Measure voltage directly at inverter terminals (V_inv = 382.0 V).',
      'Measure circuit current using Hall-effect current clamp (I = 199.0 A).',
      'Verify internal resistance: R_int = (400.0 - 384.1) / 199.0 = 0.0799 Ω.',
      'Measure cable temperature using calibrated thermal imaging camera.'
    ],
    expectedReading: 'Voltages and currents match electro-thermal simulation within ±2%.',
    safetyPrecautions: ['High voltage DC (> 60V) is lethal; wear Class 0 (1000V rated) insulating gloves and face shield when probing live HV buses.']
  },
  commonMisconceptions: [
    {
      misconception: 'A 75 kWh battery will always deliver 75 kWh of energy to the electric motor regardless of how fast you drive.',
      scientificReality: 'Drawing higher current increases internal I²R heat POWER quadratically — at 200 A the battery heat is (200)² · 0.080 = 3.17 kW, and at 400 A it quadruples to 12.7 kW. But the loss FRACTION is I · R_int / ℰ, which is only linear in current: at 200 A it is 200 · 0.080 / 400 = 4%, and at 400 A (hard acceleration) it doubles to ≈8% — it does not quadruple. The doubled fraction still significantly reduces usable vehicle driving range.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Electric vehicle acceleration power is derated by 50% after 10 minutes of highway driving',
      probableCause: 'Battery pack cooling pump failure or clogged radiator causing cell temperatures to exceed 55°C, triggering Battery Management System (BMS) thermal protection',
      diagnosticCheck: 'Connect CAN bus diagnostic scanner; read individual cell temperatures and cooling coolant flow rate sensor',
      remedy: 'Replace faulty coolant pump, bleed air from liquid cooling loop, and verify coolant flow rate meets 15 L/min specification'
    }
  ],
  hardwareApplication: 'Electric vehicle powertrain validation, grid-scale Battery Energy Storage Systems (BESS), solar inverter sizing, and high-voltage DC (HVDC) distribution.',
  practiceQuestions: [
    {
      id: 'q-ch2-24',
      question: 'In the electric vehicle powertrain problem, what is the total round-trip voltage drop across the copper wiring harness alone?',
      options: [
        'V_drop = 2.12 Volts',
        'V_drop = 15.92 Volts',
        'V_drop = 0.50 Volts',
        'V_drop = 18.04 Volts'
      ],
      correctOptionIndex: 0,
      explanation: 'V_cable = I · R_cable = 198.94 A · 0.01066 Ω = 2.12 Volts.',
      hint: 'Multiply the circuit current by total cable resistance.',
      punjabiExplanation: 'ਤਾਰਾਂ ਵਿੱਚ ਕੁੱਲ ਵੋਲਟੇਜ ਡਰਾਪ $V_{\\text{cable}} = I \\times R_{\\text{cable}} = 198.94\\text{ A} \\times 0.01066\\,\\Omega = 2.12\\text{ Volts}$ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Synthesize the complete mathematical and physical workflow for calculating the end-to-end efficiency and thermal heat dissipation of a DC battery-powered industrial motor system.',
    rubricCriteria: [
      'Calculates total loop resistance R_total = R_int + R_wire + R_load and loop current I = E / R_total.',
      'Formulates complete power balance P_chem = P_int_heat + P_wire_heat + P_load_useful.',
      'Applies Thermal Ohm’s Law ΔT = P · R_θ to determine steady-state temperatures of battery, wiring, and load.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2 & Chapter 3',
      pageNumber: 95,
      sectionTitle: 'Chapter 2-3 Comprehensive Review and Synthesis'
    }
  ],
  punjabiSummary: 'ਚੈਪਟਰ 2 ਦਾ ਸੰਪੂਰਨ ਸਿੱਟਾ: ਇਲੈਕਟ੍ਰਿਕ ਵਹੀਕਲ ਵਰਗੇ ਅਸਲ ਸਰਕਟਾਂ ਵਿੱਚ ਬੈਟਰੀ ਦੀ EMF (400V), ਅੰਦਰੂਨੀ ਰਜਿਸਟੈਂਸ ($R_{\\text{int}}$), ਤਾਰਾਂ ਦੀ ਰਜਿਸਟੈਂਸ ($R_{\\text{cable}}$), ਅਤੇ ਮੋਟਰ ਲੋਡ ਸਭ ਮਿਲ ਕੇ ਕੰਮ ਕਰਦੇ ਹਨ। ਵੋਲਟੇਜ ਡਰਾਪ, ਜੂਲ ਹੀਟਿੰਗ ਅਤੇ ਥਰਮਲ ਰਾਈਜ਼ ਦੀ ਸਹੀ ਗਣਨਾ ਕਰਕੇ ਹੀ ਸੁਰੱਖਿਅਤ ਅਤੇ ਕੁਸ਼ਲ ਇੰਜੀਨੀਅਰਿੰਗ ਹਾਰਡਵੇਅਰ ਡਿਜ਼ਾਈਨ ਕੀਤਾ ਜਾ ਸਕਦਾ ਹੈ।'
};
