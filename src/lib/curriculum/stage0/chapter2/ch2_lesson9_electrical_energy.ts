import { CurriculumLesson } from '../../types';

export const LESSON_9_ELECTRICAL_ENERGY: CurriculumLesson = {
  id: 'ch2-electrical-energy',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Electrical Energy: Joules, Watt-Hours, Energy Conversions, and Stored Fields',
  shortDescription: 'Master electrical energy: physical work W = Q·V = I·V·t, Joules vs Watt-hours, thermal/mechanical conversions, and energy stored in electric (½CV²) and magnetic (½LI²) fields.',
  estimatedMinutes: 28,
  learningObjectives: [
    'Define electrical energy as the capacity to do work: W = Q · V = \\int p(t) dt, with SI unit Joule (J) and commercial unit Kilowatt-hour (kWh).',
    'Convert seamlessly between Joules, Watt-seconds, Watt-hours (Wh), and Kilowatt-hours (1 kWh = 3.60 × 10⁶ J).',
    'Calculate energy delivered by active sources and energy converted by passive resistive, mechanical, and optical loads.',
    'Formulate electrostatic energy stored in capacitor electric fields: W_C = \\frac{1}{2} C V².',
    'Formulate magnetic energy stored in inductor magnetic fields: W_L = \\frac{1}{2} L I².'
  ],
  prerequisites: ['ch2-voltage-energy-per-charge', 'ch2-electromotive-force'],
  whyItMatters: 'Energy is the true physical commodity bought from utility grids and stored in battery packs. In electronic design, calculating energy per operational cycle determines battery operating life in portable wearables, satellite orbital power budgets, and capacitor burst energy in defibrillators and laser drivers.',
  intuitionAnalogy: 'Think of electrical energy like the total volume of water stored in an elevated reservoir. Power is the rate at which water pours out through a spigot (gallons per minute), while energy is the total gallon capacity of the tank. A tiny leak running for 10 days can drain just as much total energy as a firehose blasting for 10 seconds.',
  microscopicPhysics: 'Energy in an electric circuit is stored and transported through electromagnetic fields in the surrounding space and converted within matter at the atomic scale. In capacitors, energy is stored in dielectric polarization (stretching electron orbital clouds against atomic nuclei under an electric field \\vec{E}, energy density w_e = \\frac{1}{2} \\varepsilon E²). In inductors, energy is stored in the surrounding magnetic field created by moving charge currents (energy density w_m = \\frac{1}{2\\mu} B²). In resistors, electrical potential energy is irreversibly transferred into microscopic lattice vibrations (phonons), converting ordered electron kinetic motion into disordered thermal heat.',
  formalDefinition: 'Electrical energy (symbol W or E) is the work done by electric forces in moving electric charge through an electric potential difference: W = \\int_{t_1}^{t_2} v(t) \\cdot i(t) \\, dt. Its SI unit is the Joule (J = N·m = W·s = C·V).',
  coreTheory: 'Key Principles of Electrical Energy:\n1. Energy Integral:\n   W = \\int_{t_1}^{t_2} p(t) \\, dt = \\int_{t_1}^{t_2} v(t) \\cdot i(t) \\, dt\n   For constant DC voltage V and current I:\n   W = V \\cdot I \\cdot t = Q \\cdot V\n2. Commercial Energy Unit (Kilowatt-Hour):\n   1 \\text{ Joule (J)} = 1 \\text{ Watt-second (W}\\cdot\\text{s)}\n   1 \\text{ Watt-hour (Wh)} = (1 \\text{ W}) \\times (3600 \\text{ s}) = 3600 \\text{ Joules}\n   1 \\text{ Kilowatt-hour (kWh)} = (1000 \\text{ W}) \\times (3600 \\text{ s}) = 3.60 \\times 10^6 \\text{ Joules (3.60 MJ)}\n3. Stored Energy in Reactive Fields:\n   - Capacitive Electric Field Energy: W_C = \\frac{1}{2} C V² (stored across dielectric)\n   - Inductive Magnetic Field Energy: W_L = \\frac{1}{2} L I² (stored in magnetic core/air field)\n4. Conservation of Energy in Closed Circuits (Tellegen’s Theorem):\n   \\sum W_{\\text{supplied}} = \\sum W_{\\text{absorbed}} + \\sum W_{\\text{stored}}.',
  mathematicalModel: [
    {
      id: 'eq-dc-energy',
      name: 'DC Electrical Energy Formula',
      latex: 'W = V \\cdot I \\cdot t',
      plain: 'W = V * I * t',
      variables: [
        { symbol: 'W', meaning: 'Electrical Energy Transferred', unit: 'Joules (J)' },
        { symbol: 'V', meaning: 'DC Voltage', unit: 'Volts (V)' },
        { symbol: 'I', meaning: 'DC Current', unit: 'Amperes (A)' },
        { symbol: 't', meaning: 'Time Duration', unit: 'Seconds (s)' }
      ],
      workedSubstitution: 'V = 230.0 V, I = 10.0 A, t = 1800 s (30 min) => W = 230 * 10 * 1800 = 4,140,000 Joules (4.14 MJ / 1.15 kWh)',
      result: '4.14 MJ',
      calculatorFormulaId: 'dc_energy_formula'
    },
    {
      id: 'eq-capacitor-stored-energy',
      name: 'Capacitor Stored Electrostatic Energy',
      latex: 'W_C = \\frac{1}{2} C V^2',
      plain: 'W_C = 0.5 * C * V^2',
      variables: [
        { symbol: 'W_C', meaning: 'Stored Electrostatic Energy', unit: 'Joules (J)' },
        { symbol: 'C', meaning: 'Capacitance', unit: 'Farads (F)' },
        { symbol: 'V', meaning: 'Voltage across Capacitor Plates', unit: 'Volts (V)' }
      ],
      workedSubstitution: 'C = 470.0 µF (4.70 x 10^-4 F), V = 400.0 V => W_C = 0.5 * (4.70e-4) * (400)^2 = 0.5 * 4.70e-4 * 160000 = 37.6 Joules',
      result: '37.6 J'
    }
  ],
  derivationSteps: [
    'For a capacitor, charging current is i(t) = C · (dv/dt).',
    'Instantaneous power is p(t) = v(t) · i(t) = C · v · (dv/dt).',
    'Total energy is the time integral of power: W_C = ∫_{0}^{t} p(τ) dτ = C ∫_{0}^{V} v dv.',
    'Evaluating the standard definite integral yields: W_C = C · [v²/2]_{0}^{V} = 1/2 C V².'
  ],
  assumptions: [
    'Linear ideal capacitor and inductor components (constant C and L independent of applied voltage or current).',
    'Zero initial stored energy at t = 0.'
  ],
  workedExample: {
    problemStatement: 'An emergency automated external defibrillator (AED) uses a high-voltage pulse capacitor bank with capacitance C = 150.0 µF charged to a potential difference of V = 2000.0 V.\n(a) Calculate the total electrostatic energy W_C stored in the capacitor bank in Joules (J).\n(b) If the defibrillator discharges 80% of this stored energy into a patient’s cardiac muscle (modeled as a 50.0 Ω resistive load) in a rapid pulse lasting t = 4.00 milliseconds (ms), calculate the average electrical power delivered during the shock.\n(c) Calculate the remaining voltage V_final on the capacitor after discharging 80% of its initial energy.',
    givenValues: {
      'Capacitance (C)': '150.0 µF (1.50 x 10^-4 F)',
      'Initial Voltage (V_init)': '2000.0 V',
      'Energy Delivery Fraction': '80% (0.80)',
      'Pulse Duration (t)': '4.00 ms (0.0040 s)'
    },
    stepByStepSolution: [
      'Step 1: Calculate total initial stored energy: W_init = 1/2 * C * V_init² = 0.5 * (1.50 x 10^-4 F) * (2000 V)² = 0.5 * 1.50e-4 * 4.0e6 = 300.0 Joules.',
      'Step 2: Calculate delivered energy: W_delivered = 0.80 * 300.0 J = 240.0 Joules.',
      'Step 3: Calculate average delivered power: P_avg = W_delivered / t = (240.0 J) / (0.0040 s) = 60,000 Watts (60.0 kW).',
      'Step 4: Calculate remaining energy: W_remain = 300.0 J - 240.0 J = 60.0 Joules.',
      'Step 5: Calculate final capacitor voltage: W_remain = 1/2 * C * V_final² => V_final = sqrt(2 * W_remain / C) = sqrt(2 * 60.0 / 1.50e-4) = sqrt(800,000) = 894.4 Volts.'
    ],
    finalAnswer: 'Initial Stored Energy = 300.0 J; Delivered Power = 60.0 kW; Remaining Voltage = 894.4 V'
  },
  circuitDiagram: {
    title: 'Energy Storage and Rapid Discharge in a Pulse Power Capacitor Circuit',
    circuitId: 'ch2-pulse-energy-storage',
    type: 'SCHEMATIC',
    asciiDiagram: `  [ HIGH VOLTAGE CHARGER (+2000V) ]
         |
       [ R_charge (100k) ]
         |
         +---------[ Switch S1 (Open) ]-------+---------[ Switch S2 (Closed in Pulse) ]----+----> [ Patient / Load ]
         |                                    |                                              |      (50 Ω)
     +-------+                                |                                              |   W = 240 Joules
     |   +   |                             +------+                                          |   t = 4.0 ms
     |   C   | (150 µF)                    |      |                                          |
     |   -   | Energy = 1/2 C V^2 = 300 J  | DMM  | (Measures High Voltage)                  |
     +-------+                             |      |                                          |
         |                                 +------+                                          |
         +------------------------------------+----------------------------------------------+
                                              |
                                            (GND 0V)`,
    diagramExplanation: {
      whatItRepresents: 'High-voltage pulsed energy storage circuit showing slow charging from supply followed by rapid high-power pulse discharge into a load.',
      keyParts: ['High-Voltage DC Supply', 'Charging Current Limiter (R_charge)', 'Energy Storage Capacitor C', 'Discharge Switch S2', 'Load'],
      signalRelationships: 'Energy is slowly accumulated over several seconds (P_charge ≈ 10W), stored electrostatically in C, and released in milliseconds at massive peak power (P_discharge ≈ 60 kW).',
      whatToNotice: 'Energy is conserved: the total energy delivered to the load cannot exceed the energy stored in the capacitor.',
      commonMistake: 'Confusing power with energy: a 300 J energy pulse delivered in 4 ms produces 75,000 W of instantaneous power, but the total energy is still only 300 Joules.'
    }
  },
  visuals: [
    {
      id: "ch2-electrical-energy-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "The meter that counts your joules",
      caption: "A household electricity meter totals the energy a home consumes, billing by the kilowatt-hour. Energy — not voltage, not current — is what you actually pay for, and this lesson defines how it accumulates.",
      photo: {
        src: "/photos/ch2-l09-meter.jpg",
        alt: "The meter that counts your joules",
        fileName: "Electricity meter in India.jpg",
        credit: "GautamSudhanshu",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Electricity_meter_in_India.jpg",
      },
    },
    {
      id: "ch2-electrical-energy-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Energy = power × time",
      caption: "Compare three bars: a 10 W lamp for an hour uses 36 kJ; a 2 kW kettle for three minutes uses ten times more; one billed unit, a kilowatt-hour, is 3.6 MJ. Power tells the rate — energy is the accumulated total.",
      primary: true,
      diagramId: "ch2-d-energy-bars",
    },
    {
      id: "ch2-electrical-energy-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Store slowly, spend instantly",
      caption: "A capacitor charges gently over seconds, banking half-CV-squared of energy, then releases it in a millisecond flash. Separating the charging rate from the spending rate is the whole trick behind flash lamps, defibrillators and pulse lasers.",
      diagramId: "ch2-p-capacitor-pulse",
    },
    {
      id: "ch2-electrical-energy-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Three minutes of 2,000 watts",
      caption: "An electric kettle is the energy equation you can hear: roughly 2 kW for about three minutes is 360 kJ — enough to bring a litre of water close to boiling. Its rating plate states power; the meter bills the energy.",
      photo: {
        src: "/photos/ch2-l09-kettle.jpg",
        alt: "Three minutes of 2,000 watts",
        fileName: "2023 Czajnik elektryczny Bosch (1).jpg",
        credit: "Jacek Halicki",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:2023_Czajnik_elektryczny_Bosch_(1).jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Supercapacitors in Energy Harvesting: In solar and vibration IoT nodes, supercapacitors (e.g. 5.0 F, 3.3V) store W = 1/2 · (5) · (3.3)² = 27.2 Joules of energy, providing enough energy to keep an MCU running for hours during dark periods without battery replacement.',
    'Utility Energy Metering: Household electricity meters measure kilowatt-hours (kWh). If a 1500 W space heater runs for 4 hours each day for 30 days, the total energy consumed is W = 1.5 kW × 4 h × 30 = 180 kWh (costing $27 at $0.15/kWh).'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'To measure electrical energy delivered to a DC appliance, measure terminal voltage V (e.g. 12.0 V) with DMM in DC Volts mode.',
      'Measure operating current I (e.g. 2.50 A) with DMM in series DC Current mode.',
      'Record operating time t using a precision stopwatch (e.g. 1800 seconds = 0.5 hours).',
      'Compute energy: W (Joules) = V · I · t = (12.0 V) · (2.50 A) · (1800 s) = 54,000 J = 54.0 kJ.',
      'Compute Watt-hours: W (Wh) = (12.0 V) · (2.50 A) · (0.5 h) = 15.0 Wh.'
    ],
    expectedReading: 'Precise DC current and voltage values for calculating energy consumption.',
    safetyPrecautions: ['High-energy storage capacitors retain lethal voltages long after power is disconnected; always verify complete discharge before servicing.']
  },
  commonMisconceptions: [
    {
      misconception: 'Kilowatt-hours (kWh) and Kilowatts (kW) mean the same thing.',
      scientificReality: 'Kilowatt (kW) is a unit of POWER (rate of energy flow at a single moment). Kilowatt-hour (kWh) is a unit of ENERGY (the total cumulative quantity of work performed over time: 1 kWh = 3.6 million Joules).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Solar IoT weather station shuts down prematurely at midnight despite sunny daylight hours',
      probableCause: 'Calculated 24-hour sensor energy budget exceeded daily solar harvest energy capacity (Wh_consumed > Wh_harvested)',
      diagnosticCheck: 'Log sleep vs active current and duty cycle with precision current logger; calculate total daily energy E_day = ∑ (V · I_active · t_active + V · I_sleep · t_sleep)',
      remedy: 'Increase solar panel wattage, increase supercapacitor / LiFePO4 battery capacity, and optimize MCU firmware sleep duty cycle to 99.5%'
    }
  ],
  hardwareApplication: 'Supercapacitor backup power systems, electric vehicle powertrain battery sizing, solar PV inverter energy management, and defibrillators.',
  practiceQuestions: [
    {
      id: 'q-ch2-9',
      question: 'A 50.0 mH inductor carries a steady DC current of 4.00 A. How much magnetic energy W_L is stored in the inductor’s magnetic field?',
      options: [
        'W_L = 0.10 J',
        'W_L = 0.40 J (400 mJ)',
        'W_L = 0.80 J',
        'W_L = 3.20 J'
      ],
      correctOptionIndex: 1,
      explanation: 'Stored magnetic energy W_L = 1/2 · L · I² = 0.5 · (50.0 × 10⁻³ H) · (4.00 A)² = 0.5 · 0.050 · 16.0 = 0.40 Joules (400 mJ).',
      hint: 'Use the magnetic energy formula: W_L = 1/2 · L · I².',
      punjabiExplanation: 'ਇੰਡਕਟਰ ਵਿੱਚ ਸਟੋਰ ਹੋਈ ਮੈਗਨੈਟਿਕ ਐਨਰਜੀ $W_L = \\frac{1}{2} L I^2 = 0.5 \\times 0.050 \\times 16.0 = 0.40\\text{ Joules} = 400\\text{ mJ}$ ਹੁੰਦੀ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain the difference between electrical power and electrical energy, define the SI and commercial units for each, and calculate the total energy in Joules stored in a 1000 µF capacitor charged to 50 V.',
    rubricCriteria: [
      'States that energy is total capacity to do work (measured in Joules or kWh), while power is the instantaneous time rate of energy transfer (measured in Watts = Joules/second).',
      'Notes that 1 kWh = 3.6 × 10⁶ Joules.',
      'Calculates stored energy correctly: W_C = 1/2 · C · V² = 0.5 · (1000 × 10⁻⁶ F) · (50 V)² = 0.5 · 10⁻³ · 2500 = 1.25 Joules.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage',
      pageNumber: 48,
      sectionTitle: '2.7 Energy and Efficiency'
    }
  ],
  punjabiSummary: 'ਇਲੈਕਟ੍ਰੀਕਲ ਐਨਰਜੀ ($W = V \\cdot I \\cdot t$) ਕੁੱਲ ਕੀਤੇ ਗਏ ਕੰਮ ਦਾ ਮਾਪ ਹੈ, ਜਿਸਦੀ SI ਇਕਾਈ ਜੂਲ (Joule, J) ਅਤੇ ਵਪਾਰਕ ਇਕਾਈ ਕਿਲੋਵਾਟ-ਘੰਟਾ (kWh) ਹੈ ($1\\text{ kWh} = 3.6 \\times 10^6\\text{ Joules}$)। ਕਪੈਸੀਟਰ ਵਿੱਚ ਐਨਰਜੀ ਇਲੈਕਟ੍ਰਿਕ ਫੀਲਡ ਵਜੋਂ ਸਟੋਰ ਹੁੰਦੀ ਹੈ ($W_C = \\frac{1}{2} C V^2$) ਅਤੇ ਇੰਡਕਟਰ ਵਿੱਚ ਮੈਗਨੈਟਿਕ ਫੀਲਡ ਵਜੋਂ ($W_L = \\frac{1}{2} L I^2$)।'
};
