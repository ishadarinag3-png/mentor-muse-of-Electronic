import { CurriculumLesson } from '../../types';

export const LESSON_8_ELECTROMOTIVE_FORCE: CurriculumLesson = {
  id: 'ch2-electromotive-force',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Electromotive Force (EMF): Internal Resistance, Terminal Voltage, and Voltage Sag',
  shortDescription: 'Master EMF (ℰ): why it is energy per charge (not a force), ideal vs real sources, internal resistance R_int, open-circuit voltage, and terminal voltage sag V_T = ℰ - I·R_int.',
  estimatedMinutes: 28,
  learningObjectives: [
    'Define Electromotive Force (EMF, symbol \\mathcal{E}) as the maximum electrical potential energy imparted per unit charge by a non-electrical energy source (chemical, mechanical, photovoltaic).',
    'Clarify the historical misnomer: explain why EMF is measured in Volts (J/C), not Newtons (N).',
    'Model a real DC voltage source as an ideal EMF source in series with an internal resistance: V_T = \\mathcal{E} - I \\cdot R_{\\text{int}}.',
    'Calculate terminal voltage sag under heavy load current and analyze battery internal resistance degradation.',
    'Differentiate open-circuit voltage (V_oc = \\mathcal{E}) from loaded terminal voltage (V_T < \\mathcal{E}) and short-circuit current (I_sc = \\mathcal{E} / R_{\\text{int}}).'
  ],
  prerequisites: ['ch2-voltage-energy-per-charge', 'ch2-voltage-between-two-points'],
  whyItMatters: 'Every physical battery, solar panel, and laboratory power supply possesses internal resistance. When a high-current load (such as a starter motor, drone motor, or Wi-Fi radio transmission burst) turns on, internal resistance causes terminal voltage to drop (voltage sag), which can brown out microcontrollers and reset systems.',
  intuitionAnalogy: 'Imagine a water pump with internal friction. When all outlet valves are closed (open circuit), the pump builds its maximum static pressure (EMF, ℰ). As soon as you open the valves wide to allow maximum water flow (current I), internal pipe friction and impeller turbulence (internal resistance R_int) rob some of that pressure. The actual pressure delivered at the faucet nozzle (terminal voltage V_T) sags to a lower value. The harder the pump works, the more pressure is lost inside the pump itself.',
  microscopicPhysics: 'Inside a chemical battery, electrochemical redox reactions at the anode and cathode create a non-electrostatic chemical driving force (the chemical potential gradient). This chemical force transports electrons from the positive cathode to the negative anode against the opposing internal electrostatic electric field \\vec{E}. (Naming note for a discharging — galvanic — cell, as here: the anode is the negative terminal and the cathode is the positive terminal; the labels swap roles when the same cell is being charged. Lesson 20 describes this same internal cathode-to-anode transport in the same discharging sense.) The work done per unit charge by these non-electrostatic chemical forces defines the EMF: \\mathcal{E} = \\oint \\vec{f}_{\\text{non-elec}} \\cdot d\\vec{\\ell}. As current flows through the electrolyte and electrode interfaces, ion transport encounters finite ionic conductivity and charge transfer resistance, creating an internal ohmic voltage drop: \\Delta V_{\\text{int}} = I \\cdot R_{\\text{int}}.',
  formalDefinition: 'Electromotive Force (EMF, symbol \\mathcal{E}) is the energy per unit charge converted from non-electrical forms (chemical, mechanical, optical, or thermal) into electrical energy within a source: \\mathcal{E} = \\frac{dW_{\\text{non-elec}}}{dq}. The terminal voltage V_T delivered to an external load is V_T = \\mathcal{E} - I \\cdot R_{\\text{int}}.',
  coreTheory: 'Key Mathematical & Physical Relationships:\n1. Real Voltage Source Model:\n   V_T = \\mathcal{E} - I \\cdot R_{\\text{int}}\n   where:\n   - V_T = Terminal voltage available to load (V)\n   - \\mathcal{E} = Open-circuit EMF (V)\n   - I = Output load current (A)\n   - R_{\\text{int}} = Internal source resistance (Ω)\n2. Open-Circuit Condition (I = 0):\n   V_{\\text{oc}} = \\mathcal{E} - (0) \\cdot R_{\\text{int}} = \\mathcal{E}\n   A high-impedance DMM (10 MΩ input) draws nearly zero current (I ≈ 0.1 µA), measuring the true open-circuit EMF \\mathcal{E}.\n3. Loaded Condition (Load Resistor R_L connected):\n   I = \\frac{\\mathcal{E}}{R_{\\text{int}} + R_L}\n   V_T = I \\cdot R_L = \\mathcal{E} \\cdot \\left(\\frac{R_L}{R_{\\text{int}} + R_L}\\right)\n4. Short-Circuit Condition (R_L = 0):\n   I_{\\text{sc}} = \\frac{\\mathcal{E}}{R_{\\text{int}}}\n   All EMF energy is dissipated internally as destructive Joule heat inside the battery: P_{\\text{internal}} = I_{\\text{sc}}^2 \\cdot R_{\\text{int}}.\n5. Measuring Internal Resistance:\n   R_{\\text{int}} = \\frac{V_{\\text{oc}} - V_{\\text{loaded}}}{I_{\\text{load}}} = \\frac{\\Delta V}{\\Delta I}.\n6. Charging Condition (Current Forced INTO the Source):\n   When a charger drives current into the source instead of drawing it out, the internal drop changes sign — the charger must overcome both the EMF and the internal drop:\n   V_T = \\mathcal{E} + I \\cdot R_{\\text{int}}\n   Example: charging a 12.6 V battery (R_int = 0.05 Ω) at I = 10.0 A requires a terminal voltage of V_T = 12.6 + (10.0 \\cdot 0.05) = 12.6 + 0.50 = 13.1 V. This is why a charger always applies MORE than the battery EMF (compare the charging photo in this lesson: \"it applies more than 12 V\"). The same R_int that subtracts voltage on discharge adds to the voltage a charger must supply.',
  mathematicalModel: [
    {
      id: 'eq-terminal-voltage',
      name: 'Terminal Voltage with Internal Resistance',
      latex: 'V_T = \\mathcal{E} - I \\cdot R_{\\text{int}}',
      plain: 'V_T = EMF - I * R_int',
      variables: [
        { symbol: 'V_T', meaning: 'Terminal Voltage across external load', unit: 'Volts (V)' },
        { symbol: '\\mathcal{E}', meaning: 'Electromotive Force (Open-Circuit Voltage)', unit: 'Volts (V)' },
        { symbol: 'I', meaning: 'Load Current', unit: 'Amperes (A)' },
        { symbol: 'R_{\\text{int}}', meaning: 'Internal Source Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'EMF = 12.6 V, I = 40.0 A, R_int = 0.05 Ω => V_T = 12.6 - (40.0 * 0.05) = 12.6 - 2.0 = 10.6 V',
      result: '10.6 V',
      calculatorFormulaId: 'terminal_voltage_emf'
    },
    {
      id: 'eq-terminal-voltage-charging',
      name: 'Terminal Voltage While Charging',
      latex: 'V_T = \\mathcal{E} + I \\cdot R_{\\text{int}}',
      plain: 'V_T = EMF + I * R_int (charging)',
      variables: [
        { symbol: 'V_T', meaning: 'Terminal Voltage the charger must apply', unit: 'Volts (V)' },
        { symbol: '\\mathcal{E}', meaning: 'Electromotive Force (Open-Circuit Voltage)', unit: 'Volts (V)' },
        { symbol: 'I', meaning: 'Charging Current forced into the source', unit: 'Amperes (A)' },
        { symbol: 'R_{\\text{int}}', meaning: 'Internal Source Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'EMF = 12.6 V, I_charge = 10.0 A, R_int = 0.05 Ω => V_T = 12.6 + (10.0 * 0.05) = 12.6 + 0.50 = 13.1 V',
      result: '13.1 V'
    },
    {
      id: 'eq-internal-resistance',
      name: 'Calculated Internal Resistance',
      latex: 'R_{\\text{int}} = \\frac{V_{\\text{oc}} - V_T}{I}',
      plain: 'R_int = (V_oc - V_T) / I',
      variables: [
        { symbol: 'R_{\\text{int}}', meaning: 'Internal Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'V_{\\text{oc}}', meaning: 'Open-Circuit Voltage (EMF)', unit: 'Volts (V)' },
        { symbol: 'V_T', meaning: 'Loaded Terminal Voltage', unit: 'Volts (V)' },
        { symbol: 'I', meaning: 'Load Current Drawn', unit: 'Amperes (A)' }
      ],
      workedSubstitution: 'V_oc = 9.40 V, V_T = 7.90 V, I = 0.75 A => R_int = (9.40 - 7.90) / 0.75 = 1.50 / 0.75 = 2.00 Ω',
      result: '2.00 Ω'
    }
  ],
  derivationSteps: [
    'Apply Kirchhoff’s Voltage Law (KVL) around the single-loop real source and load circuit:',
    '\\mathcal{E} - I · R_{\\text{int}} - I · R_L = 0.',
    'Solve for loop current: I = \\mathcal{E} / (R_{\\text{int}} + R_L).',
    'The terminal voltage across external terminals is V_T = I · R_L.',
    'Substituting I yields: V_T = \\mathcal{E} - I · R_{\\text{int}}.'
  ],
  assumptions: [
    'Linear (ohmic) internal resistance approximation over the specified current range.',
    'Constant temperature (ignoring self-heating increase in internal resistance during long discharge).'
  ],
  workedExample: {
    problemStatement: 'A fresh 9.0V alkaline battery has an open-circuit EMF ℰ = 9.45 V and an internal resistance R_int = 1.50 Ω.\n(a) What is the terminal voltage V_T when powering a low-power microcontroller circuit drawing I = 10.0 mA?\n(b) What is the terminal voltage V_T when powering an electric toy motor drawing I = 1.20 A?\n(c) Calculate the power wasted as internal heat inside the battery during the 1.20 A motor operation.\n(d) Calculate the theoretical maximum short-circuit current I_sc if the battery terminals are accidentally bridged with a 0 Ω wire.',
    givenValues: {
      'EMF (ℰ)': '9.45 V',
      'Internal Resistance (R_int)': '1.50 Ω',
      'Low Load Current (I_1)': '10.0 mA (0.010 A)',
      'High Load Current (I_2)': '1.20 A'
    },
    stepByStepSolution: [
      'Step 1: Calculate V_T for low load (10 mA): V_T1 = ℰ - I_1 * R_int = 9.45 V - (0.010 A * 1.50 Ω) = 9.45 - 0.015 = 9.435 V (negligible sag).',
      'Step 2: Calculate V_T for high load (1.20 A): V_T2 = ℰ - I_2 * R_int = 9.45 V - (1.20 A * 1.50 Ω) = 9.45 - 1.80 = 7.65 V (severe 1.8V sag).',
      'Step 3: Calculate internal power dissipation at 1.20 A: P_int = I_2² * R_int = (1.20 A)² * 1.50 Ω = 1.44 * 1.50 = 2.16 Watts.',
      'Step 4: Calculate short-circuit current: I_sc = ℰ / R_int = 9.45 V / 1.50 Ω = 6.30 Amperes.'
    ],
    finalAnswer: 'Low Load V_T = 9.44 V; High Load V_T = 7.65 V (1.80 V Sag); Internal Heat = 2.16 W; Short-Circuit Current = 6.30 A'
  },
  circuitDiagram: {
    title: 'Thevenin Real Battery Model: Ideal EMF (ℰ) in Series with Internal Resistance (R_int)',
    circuitId: 'ch2-real-battery-model',
    type: 'SCHEMATIC',
    asciiDiagram: `  +------------------ REAL BATTERY HOUSING ------------------+
  |                                                          |
  |    (+) Anode -------[ R_int: 1.5 Ω ]------- ( + )        | ====> (+) Terminal A
  |                                              |           |          |
  |                                            [ ℰ ] 9.45V   |          | [ V_T = 7.65V ]
  |                                              |           |          |
  |    (-) Cathode ---------------------------- ( - )        | ====> (-) Terminal B
  |                                                          |          |
  +----------------------------------------------------------+          |
                                                                        v
                                                                   [ R_load: 6.375 Ω ]
                                                                   (Motor Load: 1.2A)`,
    diagramExplanation: {
      whatItRepresents: 'Standard equivalent circuit model of a physical chemical cell showing internal voltage drop across R_int.',
      keyParts: ['Ideal EMF Source (ℰ = 9.45V)', 'Internal Resistance (R_int = 1.5Ω)', 'Accessible External Terminals A and B', 'External Load Resistor'],
      signalRelationships: 'The internal node between ℰ and R_int is physically inaccessible inside the battery casing. External meters can only measure terminal voltage V_T across Terminals A and B.',
      whatToNotice: 'As load current increases, the internal drop I·R_int subtracts directly from ℰ, lowering the voltage delivered to the load.',
      commonMistake: 'Assuming a 9V battery will always provide 9V regardless of whether you draw 10 mA or 2 Amperes.'
    }
  },
  visuals: [
    {
      id: "ch2-electromotive-force-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "The 12 V that is not always 12 V",
      caption: "A car battery promises about 12 V, yet its terminals sag when the starter motor cranks. The gap between the promised EMF and the delivered terminal voltage is internal resistance — the subject of this lesson.",
      photo: {
        src: "/photos/ch2-l08-car-battery.jpg",
        alt: "The 12 V that is not always 12 V",
        fileName: "Starterbatterie Blei-Calcium.jpg",
        credit: "Rainer Kamenz",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Starterbatterie_Blei-Calcium.jpg",
      },
    },
    {
      id: "ch2-electromotive-force-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Inside a real battery",
      caption: "Model any real source as an ideal EMF in series with an internal resistance r. The chemistry provides the lift; the battery's own materials tax the current on its way out, so terminal voltage falls as load current rises.",
      primary: true,
      diagramId: "ch2-d-real-battery",
    },
    {
      id: "ch2-electromotive-force-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Sag in three stages",
      caption: "Watch the terminals as load grows: no load, full 12.0 V; moderate load, 2 V lost inside the battery; heavy load, 5 V lost and only 7 V delivered. A tired battery is usually a healthy EMF hiding behind a grown internal resistance.",
      diagramId: "ch2-p-terminal-sag",
    },
    {
      id: "ch2-electromotive-force-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Charging works the equation backwards",
      caption: "A smart charger connected to an auxiliary battery must push current in against the EMF, so it applies more than 12 V — enough to overcome both the EMF and the drop across internal resistance. The same model explains charging and discharging.",
      photo: {
        src: "/photos/ch2-l08-battery-charger.jpg",
        alt: "Charging works the equation backwards",
        fileName: "Auxiliary Battery & CTEK charger.jpg",
        credit: "Stephan Ridgway from Brisbane, Australia",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Auxiliary_Battery_%26_CTEK_charger.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Car Starting Brownout: When an automotive starter motor cranks an engine, it draws 300 to 500 A. Even with a tiny battery internal resistance of R_int = 0.015 Ω, the voltage drop is I · R_int = 400 · 0.015 = 6.0 V. The 12.6 V battery sags to 6.6 V during cranking, which is why headlights dim and dashboard electronics must be rated for low-voltage survival.',
    'LiPo Battery "C-Rating": In RC drones and power tools, lithium polymer batteries are rated by discharge C-rate (e.g. 50C), which directly corresponds to ultra-low internal resistance (< 2 mΩ per cell) allowing 100 A+ bursts without severe voltage sag.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Measure open-circuit voltage: connect DMM in DC Voltage mode across battery terminals with no load connected (record V_oc = ℰ).',
      'Connect a known precision power test resistor (e.g. R_load = 10.0 Ω, 10W) across the battery terminals.',
      'Quickly measure the loaded terminal voltage V_loaded with the DMM.',
      'Calculate load current: I = V_loaded / R_load.',
      'Calculate internal resistance: R_int = (V_oc - V_loaded) / I.'
    ],
    expectedReading: 'Terminal voltage sags proportionally to load current and internal resistance.',
    safetyPrecautions: ['Do not leave high-current test loads connected for more than 5 seconds to prevent battery overheating.']
  },
  commonMisconceptions: [
    {
      misconception: 'Electromotive Force (EMF) is a mechanical force measured in Newtons.',
      scientificReality: 'EMF is a historical misnomer coined by Alessandro Volta. EMF is NOT a mechanical force; it is electrical potential energy per unit charge, measured in Volts (Joules per Coulomb).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Microcontroller repeatedly reboots (brownout reset) every time the ESP32 Wi-Fi radio attempts to connect to router',
      probableCause: 'Wi-Fi transmit current pulse (350 mA) causes battery voltage to sag below MCU minimum operating threshold (2.7V)',
      diagnosticCheck: 'Connect oscilloscope across 3.3V power rail; trigger on falling edge during Wi-Fi transmission; look for negative voltage dip',
      remedy: 'Add a 470 µF low-ESR electrolytic capacitor and 10 µF ceramic capacitor directly across the 3.3V rail to supply transient pulse energy'
    }
  ],
  hardwareApplication: 'Battery internal impedance testing (EIS), power supply load regulation design, and brownout protection circuits.',
  practiceQuestions: [
    {
      id: 'q-ch2-8',
      question: 'A 12.0 V lead-acid battery has an internal resistance R_int = 0.040 Ω. When a high-power inverter draws 75.0 A from the battery, what is the terminal voltage V_T?',
      options: [
        'V_T = 12.0 V',
        'V_T = 9.00 V',
        'V_T = 15.0 V',
        'V_T = 3.00 V'
      ],
      correctOptionIndex: 1,
      explanation: 'Internal drop V_int = I · R_int = (75.0 A) · (0.040 Ω) = 3.00 V. Terminal voltage V_T = ℰ - V_int = 12.00 V - 3.00 V = 9.00 Volts.',
      hint: 'Subtract the internal I·R_int voltage drop from the open-circuit EMF.',
      punjabiExplanation: 'ਅੰਦਰੂਨੀ ਵੋਲਟੇਜ ਡ੍ਰੌਪ $V_{\\text{int}} = I \\cdot R_{\\text{int}} = 75 \\times 0.04 = 3.0\\text{ V}$ ਹੈ। ਟਰਮੀਨਲ ਵੋਲਟੇਜ $V_T = 12.0 - 3.0 = 9.00\\text{ V}$ ਰਹਿ ਜਾਵੇਗੀ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain the physical origin of Electromotive Force (EMF), why EMF is not a mechanical force, and derive the formula for battery terminal voltage sag under heavy load current.',
    rubricCriteria: [
      'Defines EMF as the non-electrostatic energy per unit charge (Joules/Coulomb = Volts) supplied by chemical/mechanical sources.',
      'Explains that EMF is an energy quantity, not a force in Newtons.',
      'Derives V_T = ℰ - I·R_int using KVL, showing that the internal ohmic drop across electrolyte/electrode resistance subtracts directly from open-circuit EMF.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage',
      pageNumber: 45,
      sectionTitle: '2.6 Electromotive Force (EMF) and Internal Resistance'
    }
  ],
  punjabiSummary: 'ਇਲੈਕਟ੍ਰੋਮੋਟਿਵ ਫੋਰਸ (EMF, $\\mathcal{E}$) ਬੈਟਰੀ ਦੁਆਰਾ ਪ੍ਰਤੀ ਕੂਲੰਬ ਚਾਰਜ ਨੂੰ ਦਿੱਤੀ ਜਾਣ ਵਾਲੀ ਕੁੱਲ ਐਨਰਜੀ ਹੈ (1 Volt = 1 J/C)। ਹਰੇਕ ਅਸਲ ਬੈਟਰੀ ਦਾ ਅੰਦਰੂਨੀ ਵਿਰੋਧ (Internal Resistance, $R_{\\text{int}}$) ਹੁੰਦਾ ਹੈ। ਜਦੋਂ ਬੈਟਰੀ ਵਿੱਚੋਂ ਵੱਧ ਕਰੰਟ ਲਿਆ ਜਾਂਦਾ ਹੈ, ਤਾਂ ਟਰਮੀਨਲ ਵੋਲਟੇਜ ਡਿੱਗ ਜਾਂਦੀ ਹੈ: $V_T = \\mathcal{E} - I \\cdot R_{\\text{int}}$।'
};
