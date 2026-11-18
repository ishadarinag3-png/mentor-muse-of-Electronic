import { CurriculumLesson } from '../../types';

export const LESSON_10_POWER: CurriculumLesson = {
  id: 'ch2-power',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Electrical Power: Rate of Energy Transfer, Passive Sign Convention, and Component Ratings',
  shortDescription: 'Master electric power: P = dW/dt, P = V·I, Passive Sign Convention (+P absorbed vs -P supplied), resistor power laws P = I²R = V²/R, and component wattage limits.',
  estimatedMinutes: 28,
  learningObjectives: [
    'Define electric power as the time rate of energy transfer: P = dW/dt = v · i, with SI unit Watt (1 W = 1 J/s).',
    'Apply the Passive Sign Convention rigorously to determine whether a circuit element is absorbing power (P > 0) or delivering power (P < 0).',
    'Derive and calculate resistive power dissipation using P = V · I = I² · R = V² / R.',
    'Select proper standard resistor wattage ratings (1/8W, 1/4W, 1/2W, 1W, 5W) and apply 50% derating rules for thermal reliability.',
    'Verify Tellegen’s Theorem: total power supplied in any lumped circuit exactly equals total power absorbed (∑ P_elements = 0).'
  ],
  prerequisites: ['ch2-voltage-energy-per-charge', 'ch2-electrical-energy'],
  whyItMatters: 'Power dissipation is the primary limitation in modern electronics design. Overloading a 1/4W resistor by dissipating 0.6W will scorch the PCB substrate, drift resistance value permanently, or cause an open-circuit failure with smoke and fire. Sizing components correctly guarantees hardware safety and thermal stability.',
  intuitionAnalogy: 'Think of power like the speedometer in a car and energy like the odometer. Power tells you how fast you are burning fuel at this exact second (speed), while energy tells you how much total fuel you burned over the entire trip (distance). A tiny flame burning for 10 hours and a flash of dynamite burning for 1 millisecond might release the exact same energy (Joules), but the dynamite has millions of times higher power (Watts) because that energy is released in a microsecond.',
  microscopicPhysics: 'When voltage drives current through a material, the electric field does work on mobile electrons at the microscopic rate p = \\vec{J} \\cdot \\vec{E} (power density in W/m³). Integrating this local rate over the entire physical volume of the component yields the total macroscopic power: P = \\int_{V} (\\vec{J} \\cdot \\vec{E}) dV = V \\cdot I. In passive resistors, electrons repeatedly collide with lattice atoms, transferring 100% of this electric work directly into thermal phonons (Joule heating).',
  formalDefinition: 'Electric power (symbol P or p) is the instantaneous time rate of doing work or transferring electrical energy: p(t) = \\frac{dw}{dt} = v(t) \\cdot i(t). Its SI unit is the Watt (W), defined as one Joule per second (1 W = 1 J/s = 1 V·A).',
  coreTheory: 'Key Principles of Electrical Power:\n1. Fundamental Power Equation:\n   p(t) = v(t) \\cdot i(t)\n2. The Passive Sign Convention (PSC):\n   - If current enters the POSITIVE (+) voltage terminal of a two-terminal element: p = +v · i. If p > 0, the element is ABSORBING (consuming/dissipating) power (e.g. resistors, charging batteries).\n   - If current enters the NEGATIVE (-) voltage terminal (or exits the (+) terminal): p = -v · i. If p < 0, the element is DELIVERING (supplying) power (e.g. active power supplies, discharging batteries).\n3. Resistive Power Laws (Joule’s Laws):\n   Substituting Ohm’s Law (V = I·R, I = V/R) into P = V·I gives:\n   P = V \\cdot I = I^2 \\cdot R = \\frac{V^2}{R}\n   Note: For any passive resistor (R > 0), power is always positive (absorbed as heat), regardless of current direction.\n4. Conservation of Power (Tellegen’s Theorem):\n   In every valid lumped circuit model at every instant:\n   \\sum_{k=1}^{N} p_k(t) = 0 \\quad \\Longleftrightarrow \\quad \\sum P_{\\text{supplied}} = \\sum P_{\\text{absorbed}}\n5. Component Wattage Sizing & Derating:\n   Resistors are commercially manufactured in standard power ratings: 0402 SMD (1/16W = 62.5 mW), 0805 SMD (1/8W = 125 mW), 1206 SMD (1/4W = 250 mW), through-hole 1/4W, 1/2W, 1W, 2W, 5W, 10W. To prevent thermal degradation, apply 50% derating in professional hardware design (a resistor dissipating 0.15W should use a 1/2W rated part).\n6. AC Power Note (RMS Values):\n   The formulas above are written for DC. For AC, the same power law holds for a purely resistive load when RMS values are used:\n   P = V_{\\text{rms}} \\cdot I_{\\text{rms}} = \\frac{V_{\\text{rms}}^2}{R} = I_{\\text{rms}}^2 \\cdot R\n   RMS (root mean square, defined in the primer in Lesson 21) is the AC value that produces the same heating as the equivalent DC value, which is why mains voltages are quoted in RMS: a \"120 V AC\" bulb socket delivers 120 V RMS, so a resistive bulb drawing 0.50 A RMS dissipates P = 120 \\cdot 0.50 = 60 W — exactly as the DC formula predicts. This RMS form is for resistive loads only; for reactive or motor loads a power-factor term is also needed (treated in later AC work).',
  mathematicalModel: [
    {
      id: 'eq-power-vi',
      name: 'Electric Power Formula',
      latex: 'P = V \\cdot I',
      plain: 'P = V * I',
      variables: [
        { symbol: 'P', meaning: 'Electrical Power', unit: 'Watts (W = J/s)' },
        { symbol: 'V', meaning: 'Voltage across component', unit: 'Volts (V)' },
        { symbol: 'I', meaning: 'Current through component', unit: 'Amperes (A)' }
      ],
      workedSubstitution: 'V = 12.0 V, I = 2.50 A => P = (12.0 V) * (2.50 A) = 30.0 Watts',
      result: '30.0 W',
      calculatorFormulaId: 'power_vi'
    },
    {
      id: 'eq-power-i2r',
      name: 'Resistive Power Dissipation (Current Form)',
      latex: 'P = I^2 \\cdot R',
      plain: 'P = I^2 * R',
      variables: [
        { symbol: 'P', meaning: 'Dissipated Power', unit: 'Watts (W)' },
        { symbol: 'I', meaning: 'Current through Resistor', unit: 'Amperes (A)' },
        { symbol: 'R', meaning: 'Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'I = 0.05 A (50 mA), R = 470.0 Ω => P = (0.05)^2 * 470 = 0.0025 * 470 = 1.175 Watts',
      result: '1.18 W',
      calculatorFormulaId: 'power_i2r'
    },
    {
      id: 'eq-power-v2r',
      name: 'Resistive Power Dissipation (Voltage Form)',
      latex: 'P = \\frac{V^2}{R}',
      plain: 'P = V^2 / R',
      variables: [
        { symbol: 'P', meaning: 'Dissipated Power', unit: 'Watts (W)' },
        { symbol: 'V', meaning: 'Voltage across Resistor', unit: 'Volts (V)' },
        { symbol: 'R', meaning: 'Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'V = 5.0 V, R = 100.0 Ω => P = (5.0)^2 / 100 = 25.0 / 100 = 0.250 Watts (250 mW)',
      result: '250 mW',
      calculatorFormulaId: 'power_v2r'
    }
  ],
  derivationSteps: [
    'Define electric power as time derivative of work: p = dw/dt.',
    'By definition of voltage, dw = v · dq. Substitute: p = (v · dq)/dt = v · (dq/dt).',
    'By definition of current, i = dq/dt. Therefore, p = v · i.',
    'For a linear resistor, substitute Ohm’s Law v = i · R: p = (i · R) · i = i² · R.',
    'Alternatively, substitute i = v / R: p = v · (v / R) = v² / R.'
  ],
  assumptions: [
    'Lumped component approximation holds.',
    'Resistor is purely ohmic and within linear thermal operating boundary.'
  ],
  workedExample: {
    problemStatement: 'A design engineer needs to drop a 12.0 V supply rail down to 3.3 V to power an LED indicator string drawing a constant current I = 40.0 mA (0.040 A) using a series current-limiting resistor R_drop.\n(a) Calculate the required resistance value R_drop.\n(b) Calculate the power P_R dissipated in the drop resistor.\n(c) Calculate the power P_LED delivered to the LED string.\n(d) Calculate the total power P_source supplied by the 12V supply, and verify conservation of power.\n(e) Select an appropriate standard resistor wattage rating for R_drop incorporating a 50% engineering derating factor.',
    givenValues: {
      'Source Voltage (V_s)': '12.0 V',
      'LED String Voltage (V_LED)': '3.3 V',
      'Operating Current (I)': '40.0 mA (0.040 A)'
    },
    stepByStepSolution: [
      'Step 1: Calculate voltage drop across resistor: V_R = V_s - V_LED = 12.0 V - 3.3 V = 8.70 V.',
      'Step 2: Calculate required resistance: R_drop = V_R / I = (8.70 V) / (0.040 A) = 217.5 Ω (standard 220 Ω resistor).',
      'Step 3: Calculate power dissipated in resistor: P_R = V_R * I = (8.70 V) * (0.040 A) = 0.348 W (348 mW).',
      'Step 4: Calculate power delivered to LEDs: P_LED = V_LED * I = (3.30 V) * (0.040 A) = 0.132 W (132 mW).',
      'Step 5: Calculate total source power: P_source = V_s * I = (12.0 V) * (0.040 A) = 0.480 W (480 mW).',
      'Step 6: Verify power conservation: P_source (480 mW) = P_R (348 mW) + P_LED (132 mW) = 480 mW (Balances exactly!).',
      'Step 7: Component sizing with 50% derating: P_rating >= P_R / 0.50 = 0.348 / 0.50 = 0.696 W. A standard 1/4W (0.25W) or 1/2W (0.50W) resistor would overheat. A 1.0 Watt rated resistor MUST be selected.'
    ],
    finalAnswer: 'R_drop = 217.5 Ω; Resistor Power = 348 mW; LED Power = 132 mW; Source Power = 480 mW; Required Rating = 1.0 Watt Resistor'
  },
  circuitDiagram: {
    title: 'Passive Sign Convention and Power Flow in a DC Circuit',
    circuitId: 'ch2-passive-sign-convention',
    type: 'SCHEMATIC',
    asciiDiagram: `               Current I = 40 mA exits (+) terminal ===>
             +----------------------------------------------+
             |                                              |
           +---+                                          +---+
           | + |  DC Source (+12V)                        | + |  Drop Resistor R_drop
           |   |  P_source = -V*I = -480 mW               |   |  V_R = 8.7V
           | - |  (Power DELIVERED: P < 0)                | - |  P_R = +V*I = +348 mW (ABSORBED)
           +---+                                          +---+
             |                                              |
             |                                            +---+
             |                                            | + |  LED String (+3.3V)
             |                                            |   |  P_LED = +V*I = +132 mW (ABSORBED)
             |                                            | - |
             |                                            +---+
             |                                              |
             +----------------------------------------------+
                            <=== Return Current ===`,
    diagramExplanation: {
      whatItRepresents: 'Closed circuit demonstrating Passive Sign Convention: current entering positive terminal absorbs power (+P), while current exiting positive terminal delivers power (-P).',
      keyParts: ['12V DC Voltage Source', 'Drop Resistor R_drop', 'LED String Load', 'Directional Current Loops'],
      signalRelationships: 'P_source + P_R + P_LED = -480 mW + 348 mW + 132 mW = 0 mW. Tellegen’s theorem is satisfied perfectly.',
      whatToNotice: 'The resistor consumes 72.5% of total source power as wasted thermal heat, highlighting the inefficiency of linear resistive dropping.',
      commonMistake: 'Selecting a standard 1/4W resistor because "it’s just a small LED circuit", causing the resistor to overheat and smoke.'
    }
  },
  visuals: [
    {
      id: "ch2-power-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Five kilowatts on demand",
      caption: "An electric shower is among the hungriest appliances in a home — several kilowatts converted to heat the instant water flows. Power ratings like this decide cable sizes, breaker ratings and whether a circuit is safe.",
      photo: {
        src: "/photos/ch2-l10-electric-shower.jpg",
        alt: "Five kilowatts on demand",
        fileName: "Chuveiro eletrico brasileiro.jpg",
        credit: "HenriqueBarraMansa",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Chuveiro_eletrico_brasileiro.jpg",
      },
    },
    {
      id: "ch2-power-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The passive sign convention",
      caption: "Label a component's positive terminal and watch the current: entering the positive terminal means the element absorbs P = V × I; leaving it means the element delivers. The convention turns sign into information — positive absorbs, negative supplies.",
      primary: true,
      diagramId: "ch2-d-passive-sign",
    },
    {
      id: "ch2-power-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Power always balances",
      caption: "Trace 24 W leaving a source: 14 W into the lamp, 6 W into the heater, 4 W into the motor. Nothing vanishes and nothing appears — at every instant, power delivered equals power absorbed, a check that catches calculation errors.",
      diagramId: "ch2-p-power-balance",
    },
    {
      id: "ch2-power-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Ratings are thermal promises",
      caption: "Power transistors bolted to heatsinks: a device's power rating is really a promise about how much heat it can shed. Exceed the watts and the silicon overheats long before any electrical limit is reached.",
      photo: {
        src: "/photos/ch2-l10-heatsinks.jpg",
        alt: "Ratings are thermal promises",
        fileName: "Power Transistor Heat Sinks.jpg",
        credit: "DMGualtieri",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Power_Transistor_Heat_Sinks.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'SMD Resistor Power Sizing: Standard 0805 SMD resistors are rated for 1/8W (125 mW). If placed in a 5V line with 100 Ω (P = 5²/100 = 250 mW), the component will reach > 150°C and desolder itself from the PCB.',
    'Efficiency of Switching Regulators: Because linear drop resistors waste power as heat (P = V_drop · I), engineers replace them with switching buck regulators that achieve 90-95% efficiency, reducing wasted heat from 348 mW down to ~30 mW.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Measure voltage drop across the operating resistor using a DMM in DC Volts mode (e.g. V_R = 8.70 V).',
      'Measure circuit current using DMM in series DC Current mode (e.g. I = 40.0 mA).',
      'Calculate actual operating power: P = V_R · I = (8.70 V) · (0.040 A) = 0.348 W.',
      'Check manufacturer datasheet for resistor package power rating (e.g. 1/4W = 0.25 W).',
      'Confirm that operating power does not exceed rated power (0.348 W > 0.25 W indicates an unsafe design).'
    ],
    expectedReading: 'Accurate voltage and current to calculate true power dissipation.',
    safetyPrecautions: ['Resistors operating near power limit become extremely hot; never touch with bare fingers during operation.']
  },
  commonMisconceptions: [
    {
      misconception: 'A 1/4W resistor will always dissipate 0.25 Watts in any circuit.',
      scientificReality: 'The 1/4W rating is a MAXIMUM SAFE THERMAL LIMIT, not what the resistor actually draws. The actual power dissipated is determined solely by the circuit (P = V²/R = I²R). If P_actual < 0.25W, it runs cool; if P_actual > 0.25W, it overheats and burns out.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'A 100 Ω pull-up resistor on a circuit board turns brown, smokes, and cracks in half',
      probableCause: 'Resistor power rating exceeded (e.g. 1/8W SMD part connected across 12V rail dissipating P = 12²/100 = 1.44 W, exceeding rating by 1150%)',
      diagnosticCheck: 'Calculate actual power dissipation P = V²/R; compare against package rating on schematic BOM',
      remedy: 'Replace resistor with higher resistance value (e.g. 10 kΩ, P = 14.4 mW) or increase package power rating to a 2W wirewound part'
    }
  ],
  hardwareApplication: 'Power supply efficiency calculations, heatsink sizing, SMD resistor package selection, and dummy load testing.',
  practiceQuestions: [
    {
      id: 'q-ch2-10',
      question: 'A 50.0 Ω power resistor is connected across a 30.0 V DC bench power supply. What is the power dissipated in the resistor, and what minimum power rating is required with 50% derating?',
      options: [
        'Power = 0.60 W; Rating = 1.2 W',
        'Power = 18.0 W; Rating = 36.0 W (e.g. 40W or 50W part)',
        'Power = 1500 W; Rating = 3000 W',
        'Power = 9.0 W; Rating = 18.0 W'
      ],
      correctOptionIndex: 1,
      explanation: 'P = V² / R = (30.0 V)² / (50.0 Ω) = 900 / 50 = 18.0 Watts. Applying 50% derating: P_rating = 18.0 W / 0.50 = 36.0 Watts (requires a standard 40W or 50W chassis-mount power resistor with heatsink).',
      hint: 'Use P = V² / R, then divide by 0.5 for 50% derating.',
      punjabiExplanation: 'ਪਾਵਰ $P = V^2 / R = 30^2 / 50 = 900 / 50 = 18.0\\text{ Watts}$ ਹੈ। 50% ਡੀਰੇਟਿੰਗ ਨਿਯਮ ਅਨੁਸਾਰ ਘੱਟੋ-ਘੱਟ $36\\text{ W}$ (ਜਿਵੇਂ ਕਿ 40W ਜਾਂ 50W) ਰੇਟਿੰਗ ਵਾਲਾ ਰਜਿਸਟਰ ਚਾਹੀਦਾ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain the Passive Sign Convention for electrical power, derive the three forms of resistive power dissipation (P = VI = I²R = V²/R), and explain why engineers apply a 50% power derating factor to resistors in commercial hardware.',
    rubricCriteria: [
      'Explains that in Passive Sign Convention, power entering the positive terminal is positive (absorbed/dissipated), while power exiting the positive terminal is negative (delivered/supplied).',
      'Derives P = I²R and P = V²/R by combining P = VI with Ohm’s Law V = IR.',
      'Explains that 50% derating ensures the component runs at a safe internal junction temperature below PCB solder melting and thermal aging limits.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage',
      pageNumber: 52,
      sectionTitle: '2.8 Power, Efficiency, and Component Ratings'
    }
  ],
  punjabiSummary: 'ਇਲੈਕਟ੍ਰੀਕਲ ਪਾਵਰ ($P = dW/dt = V \\cdot I$) ਐਨਰਜੀ ਖਪਤ ਹੋਣ ਦੀ ਦਰ ਹੈ, ਜਿਸਦੀ ਇਕਾਈ ਵਾਟ (Watt, 1 W = 1 J/s) ਹੈ। ਰਜਿਸਟਰਾਂ ਲਈ $P = I^2 R = V^2 / R$ ਹੁੰਦਾ ਹੈ। ਕੰਪੋਨੈਂਟਸ ਨੂੰ ਸੜਨ ਤੋਂ ਬਚਾਉਣ ਲਈ ਹਮੇਸ਼ਾ ਅਸਲ ਖਪਤ ਨਾਲੋਂ ਦੁੱਗਣੀ ਰੇਟਿੰਗ (50% Derating) ਵਾਲਾ ਰਜਿਸਟਰ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ।'
};
