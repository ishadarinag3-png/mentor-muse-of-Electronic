import { CurriculumLesson } from '../../types';

export const ch3_lesson21_max_power_transfer: CurriculumLesson = {
  id: 'ch3_l21_max_power_transfer',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 21: Maximum Power Transfer Theorem',
  shortDescription: 'Master the Maximum Power Transfer Theorem: calculus derivation of the load matching condition R_L = R_th, maximum deliverable power P_max = V_th² / (4·R_th), the strict 50% efficiency constraint, and RF impedance matching vs power grid high-efficiency engineering.',
  estimatedMinutes: 30,
  learningObjectives: [
    'Derive the Maximum Power Transfer condition R_L = R_th by setting the first derivative dP_L / dR_L equal to zero.',
    'Calculate the theoretical maximum power delivered to a matched load: P_max = V_th² / (4 · R_th).',
    'Explain why efficiency is exactly 50% under maximum power transfer conditions, with 50% of generated power wasted as internal heat.',
    'Differentiate between communication/RF systems (where power matching is mandatory) and utility power distribution (where high efficiency R_L >> R_s is mandatory).',
    'Graph and analyze the power transfer curve as a function of the resistance ratio R_L / R_th.'
  ],
  prerequisites: ['ch2-power', 'ch3_l19_thevenin_theorem'],
  whyItMatters: 'Impedance matching is essential in RF communications (50 Ω antennas), audio systems, and weak sensor interfaces to extract the maximum possible signal power from a source. Understanding the 50% efficiency trade-off prevents costly engineering misapplications in power electronics.',
  intuitionAnalogy: 'Think of pedaling a multi-gear bicycle up a steep hill: if you choose a gear that is too high (massive load resistance R_L >> R_s), you can barely push the pedals and do zero work. If you choose a gear that is too low (tiny load resistance R_L << R_s), your legs spin frantically with zero mechanical resistance and do zero work. Maximum mechanical power transfers to the wheels only when the pedal resistance matches your biological leg muscle impedance (R_L = R_s).',
  microscopicPhysics: 'As load resistance R_L increases, the drift current I decreases according to I = V_th / (R_th + R_L), while the voltage across the load V_L increases according to V_L = V_th · [R_L / (R_th + R_L)]. Because power is the product of current and voltage (P = V_L · I), the power function forms a parabolic curve that reaches its global mathematical peak exactly where the rate of current decrease balances the rate of voltage increase, occurring at R_L = R_th.',
  formalDefinition: 'The Maximum Power Transfer Theorem states that maximum active power is transferred from a linear active source network with Thévenin equivalent resistance R_th to a variable resistive load R_L if and only if the load resistance equals the Thévenin resistance (R_L = R_th).',
  coreTheory: 'Key governing principles of Maximum Power Transfer:\n1. Matching Condition: For a fixed source network (V_th, R_th), maximum power is delivered to the load when R_L = R_th.\n2. Maximum Power Formula: P_{\\text{max}} = \\frac{V_{\\text{th}}^2}{4 R_{\\text{th}}}.\n3. The 50% Efficiency Rule: At maximum power transfer (R_L = R_th), the internal source resistance dissipates the exact same power as the external load: P_{\\text{source}} = P_{\\text{load}} = I^2 R_{\\text{th}}. Therefore, electrical efficiency is strictly \\eta = \\frac{P_{\\text{load}}}{P_{\\text{total}}} = \\frac{I^2 R_L}{I^2(R_{\\text{th}} + R_L)} = \\frac{R_L}{2 R_L} = 50.0\\%.\n4. Power Grid vs RF / Signal Domain:\n   - In Signal & RF Systems (Antennas, Microphones): Signal power is tiny (milliwatts/microwatts); maximizing energy transfer and preventing reflections is paramount, so systems are designed for exact 50 Ω impedance matching (50% efficiency accepted).\n   - In Utility Power Distribution (Megawatts): 50% efficiency would vaporize power plants and waste gigawatts of energy. Power grids are designed for MAXIMUM EFFICIENCY (η > 98%), keeping source resistance R_s as close to zero as possible, ensuring R_L \\gg R_s.\n5. Fixed Load, Variable Source: If the load R_L is fixed and you are designing the source, make R_th as SMALL AS POSSIBLE (R_th → 0) to maximize power delivered to the load.',
  mathematicalModel: [
    {
      id: 'eq-ch3-21-max-power',
      name: 'Maximum Power Transfer Equation',
      latex: 'P_{\\text{max}} = \\frac{V_{\\text{th}}^2}{4 R_{\\text{th}}} \\quad (\\text{when } R_L = R_{\\text{th}})',
      plain: 'P_max = V_th^2 / (4 * R_th)',
      variables: [
        { symbol: 'P_max', meaning: 'Maximum Power Delivered to Matched Load', unit: 'Watts (W)' },
        { symbol: 'V_th', meaning: 'Thévenin Source Voltage', unit: 'Volts (V)' },
        { symbol: 'R_th', meaning: 'Thévenin Source Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'P_max = (20.0 V)^2 / (4 * 50.0 Ω) = 400.0 / 200.0 = 2.00 Watts',
      result: '2.00 Watts'
    },
    {
      id: 'eq-ch3-21-efficiency',
      name: 'Electrical Efficiency Formula',
      latex: '\\eta = \\left( \\frac{P_{\\text{load}}}{P_{\\text{total}}} \\right) \\times 100\\% = \\left( \\frac{R_L}{R_{\\text{th}} + R_L} \\right) \\times 100\\%',
      plain: 'eta = (R_L / (R_th + R_L)) * 100%',
      variables: [
        { symbol: 'eta', meaning: 'Energy Conversion Efficiency', unit: 'Percent (%)' },
        { symbol: 'R_L', meaning: 'Load Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'eta = (50 Ω / (50 Ω + 50 Ω)) * 100% = 50.0%',
      result: '50.0%'
    }
  ],
  derivationSteps: [
    'Express load power P_L as a function of load resistance R_L: P_L = I_L² · R_L = [ V_th / (R_th + R_L) ]² · R_L = V_th² · R_L · (R_th + R_L)⁻².',
    'To find the maximum of P_L with respect to R_L, compute the first derivative dP_L / dR_L using the product and chain rules: dP_L / dR_L = V_th² · [ 1 · (R_th + R_L)⁻² + R_L · (-2)(R_th + R_L)⁻³ · 1 ].',
    'Factor out (R_th + R_L)⁻³: dP_L / dR_L = V_th² · [ (R_th + R_L) - 2·R_L ] / (R_th + R_L)³ = V_th² · (R_th - R_L) / (R_th + R_L)³.',
    'Set the first derivative to zero: dP_L / dR_L = 0 => V_th² · (R_th - R_L) = 0.',
    'Because V_th ≠ 0, this strictly requires: R_th - R_L = 0 => R_L = R_th.',
    'Substitute R_L = R_th back into the power equation: P_max = V_th² · R_th / (R_th + R_th)² = V_th² · R_th / (2·R_th)² = V_th² / (4·R_th) (Q.E.D.).'
  ],
  assumptions: [
    'Linear source network characterized by constant V_th and R_th.',
    'Load is purely resistive (DC domain; for AC domain, load impedance must be the complex conjugate Z_L = Z_th*).'
  ],
  workedExample: {
    problemStatement: 'An RF transmitter output stage has a Thévenin equivalent open-circuit voltage of V_th = 40.0 V and an internal output impedance of R_th = 50.0 Ω. (a) What load resistance R_L will extract the maximum possible RF power from the transmitter? (b) Calculate the maximum power P_max delivered to this matched load. (c) Calculate the internal power dissipated as heat inside the transmitter under matched conditions. (d) Calculate the power delivered if an unmatched 200.0 Ω antenna is connected instead, and determine the efficiency in both cases.',
    givenValues: {
      'Thévenin Voltage (V_th)': '40.0 V',
      'Thévenin Resistance (R_th)': '50.0 Ω',
      'Matched Load': 'R_L1 = 50.0 Ω',
      'Unmatched Load': 'R_L2 = 200.0 Ω'
    },
    stepByStepSolution: [
      'Step 1: By the Maximum Power Transfer Theorem, maximum power occurs when R_L = R_th = 50.0 Ω.',
      'Step 2: Calculate maximum load current: I_L1 = V_th / (R_th + R_L1) = 40.0 V / (50.0 Ω + 50.0 Ω) = 40.0 / 100.0 = 0.400 A.',
      'Step 3: Calculate maximum delivered load power: P_max = I_L1² · R_L1 = (0.400 A)² · 50.0 Ω = 0.160 · 50.0 = 8.00 Watts. (Formula check: P_max = V_th² / (4·R_th) = (40)² / (4 · 50) = 1600 / 200 = 8.00 W).',
      'Step 4: Calculate internal transmitter power dissipation: P_internal = I_L1² · R_th = (0.400 A)² · 50.0 Ω = 8.00 Watts. Efficiency η1 = 8.00 / (8.00 + 8.00) = 50.0%.',
      'Step 5: Connect unmatched 200.0 Ω load: I_L2 = 40.0 V / (50.0 Ω + 200.0 Ω) = 40.0 / 250.0 = 0.160 A.',
      'Step 6: Calculate delivered power for 200.0 Ω load: P_L2 = I_L2² · R_L2 = (0.160 A)² · 200.0 Ω = 0.0256 · 200.0 = 5.12 Watts (A 36% reduction in delivered power!).',
      'Step 7: Calculate efficiency with 200.0 Ω load: η2 = R_L2 / (R_th + R_L2) = 200 / (50 + 200) = 200 / 250 = 80.0%.'
    ],
    finalAnswer: 'Matched Load R_L = 50.0 Ω; Maximum Power P_max = 8.00 W (50% Efficiency); Unmatched 200 Ω Power = 5.12 W (80% Efficiency)'
  },
  circuitDiagram: {
    title: 'Maximum Power Transfer Curve and Matched Circuit Diagram',
    circuitId: 'ch3-max-power-transfer-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      MATCHED THÉVENIN SOURCE AND LOAD CIRCUIT:
      [ +40V ]----+----[ R_th: 50.0 Ω ]----+----[ TERMINAL A ]
                  |                        |
                +---+                      +---> [ Matched Load R_L = 50.0 Ω ]
         (V_th) | + |                            I_L = 0.400 A
          40V   |   |                            V_L = 20.0 V
                | - |                            P_load = 8.00 W (PEAK POWER!)
                +---+                            P_source_internal = 8.00 W (HEAT!)
                  |                        |     Efficiency η = 50.0%
      [ Ground 0V ]+------------------------+----[ TERMINAL B ]
      
      POWER TRANSFER CURVE (P_L vs R_L / R_th):
       Power P_L (W)
          ^
      8W -|                * * * (PEAK AT R_L = R_th = 50 Ω)
          |              *       *
      6W -|            *           *  (P_L = 5.12W at 200 Ω)
          |          *               * *
      4W -|        *                     * * *
          |      *                             * * * *
      0W -+------+-------------+-------------------------> Load Resistance R_L
          0    R_th/2        R_th                     4·R_th`,
    schematicNodes: [
      'Internal Ideal Source Node: +40.0 V',
      'Terminal A (Output Pin): Exactly +20.0 V under matched load',
      'Terminal B (Return Reference): 0.0 V Reference Ground'
    ],
    diagramExplanation: {
      whatItRepresents: 'A matched 50Ω source and load system delivering peak 8.00 W power, alongside the characteristic bell-shaped power curve peaking at R_L = R_th.',
      keyParts: ['Thévenin Voltage Source V_th (40V)', 'Source Internal Resistance R_th (50Ω)', 'Variable Load Resistor R_L', 'Terminals A and B'],
      signalRelationships: 'Under matched conditions, the 40V source splits equally: 20V drops across internal R_th and 20V drops across external R_L.',
      whatToNotice: 'When R_L < R_th, current is high but voltage is low; when R_L > R_th, voltage is high but current is low. Power peaks exactly at R_L = R_th.',
      commonMistake: 'Confusing Maximum Power Transfer (50% efficiency) with Maximum Efficiency (which occurs as R_L approaches infinity).'
    }
  },
  visuals: [
    {
      id: "ch3-l21-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Matching in miniature: a solar charge controller",
      caption: "This controller's real job is matching: it continuously adjusts the operating point so the solar panel delivers the maximum power it can. The theorem behind that hunt — load resistance equal to source resistance — is this lesson's subject.",
      photo: {
        src: "/photos/ch3-l21-charge-controller.jpg",
        alt: "Matching in miniature: a solar charge controller",
        fileName: "Solar charge controller 5 amp.jpg",
        credit: "Aksharenter2",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Solar_charge_controller_5_amp.jpg",
      },
    },
    {
      id: "ch3-l21-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The maximum power curve",
      caption: "Sweep the load from 10 Ω to 400 Ω against a 40 V source behind 50 Ω and the power rises, peaks at exactly 8.00 W when R_L = R_th = 50 Ω, then falls away. Every power below the peak occurs at two different load values, one on each side of the match.",
      primary: true,
      diagramId: "ch3-d-max-power-curve",
    },
    {
      id: "ch3-l21-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The matching rule, with its warning",
      caption: "Reduce the source to its Thévenin form, set R_L = R_th, and the peak power is V_th squared over 4·R_th. But efficiency at the match is only 50 percent — half the power heats the source itself — so matching serves signals and sensors, never power delivery.",
      diagramId: "ch3-p-max-power-recipe",
    },
    {
      id: "ch3-l21-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Matching at full scale: a radio transmitter",
      caption: "A transmitter like this one is matched to its aerial so the greatest possible signal power leaves the station instead of reflecting back down the feeder. Antenna matching is maximum power transfer at work: small signals, where 50 percent efficiency is a fair price.",
      photo: {
        src: "/photos/ch3-l21-radio-transmitter.jpg",
        alt: "Matching at full scale: a radio transmitter",
        fileName: "Radio Transmitter - geograph.org.uk - 338253.jpg",
        credit: "DAVID JOHN SHERLOCK",
        license: "CC BY-SA 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Radio_Transmitter_-_geograph.org.uk_-_338253.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'RF Transmission Line Impedance Matching (50 Ω / 75 Ω): In Wi-Fi, cellular base stations, and cable TV, all transmitter outputs, coaxial cables, and antennas are matched to exactly 50.0 Ω (or 75.0 Ω) to maximize transmitted RF power and eliminate damaging reflected wave standing ratios (VSWR = 1.0).',
    'Audio Power Amplifiers to Loudspeakers: Audio power amplifiers are designed with ultra-low output impedance (R_th < 0.05 Ω) driving 8 Ω speakers. This is NOT matched for maximum power transfer, but for MAXIMUM DAMPING FACTOR (DF = 8 / 0.05 = 160) and >90% power efficiency.'
  ],
  realWorldNonIdeal: [
    'In real battery power systems, running at R_L = R_th discharges the battery at its maximum C-rate, causing severe electrolyte self-heating that can trigger thermal runaway.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Build a Thévenin source with V_th = 10.0 V and R_th = 100 Ω on a breadboard.',
      'Connect a variable decade resistance box as R_L across the output.',
      'Sweep R_L through values: 20 Ω, 50 Ω, 100 Ω, 200 Ω, 500 Ω, 1000 Ω.',
      'For each step, measure V_L with DMM in DC Volts.',
      'Calculate P_L = V_L² / R_L for each resistance value.',
      'Observe that P_L reaches its absolute maximum (0.250 W) exactly when R_L = 100 Ω (where V_L = 5.00 V).'
    ],
    expectedReading: 'Peak power P_max = 0.250 W measured at R_L = 100 Ω (V_L = 5.00 V).',
    safetyPrecautions: ['Verify power ratings of the source resistor; at match, R_th dissipates P_max internally.']
  },
  commonMisconceptions: [
    {
      misconception: 'Power companies match their transmission line load impedance to the power plant internal generator resistance.',
      scientificReality: 'This is a catastrophic misconception! If a 1,000 Megawatt power plant operated at matched impedance (R_L = R_gen), 1,000 MW would be wasted as heat inside the generators, melting the power station. Power utilities operate with R_L >> R_source to achieve >98% efficiency.'
    },
    {
      misconception: 'If you want to maximize power to a fixed load R_L, you should choose a power supply with R_th = R_L.',
      scientificReality: 'The theorem states that for a FIXED SOURCE, you choose R_L = R_th. But if the LOAD is fixed, you should choose a power supply with the LOWEST POSSIBLE R_th (ideally R_th = 0 Ω) to maximize power delivered to that load.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'RF transmitter power amplifier overheats and output signal is weak',
      probableCause: 'Impedance mismatch between antenna and transmitter (e.g. 50 Ω transmitter driving 200 Ω load), causing reflected power and high VSWR',
      diagnosticCheck: 'Measure Return Loss and Voltage Standing Wave Ratio (VSWR) with an RF Vector Network Analyzer (VNA); VSWR should be < 1.5:1.',
      remedy: 'Install an LC matching network or antenna tuning unit (ATU) to transform the load impedance to 50 Ω.'
    },
    {
      symptom: 'Solar panel delivers far less power than its rated peak wattage (P_mp)',
      probableCause: 'Inverter is operating at the wrong load point along the IV curve instead of the Maximum Power Point (MPP)',
      diagnosticCheck: 'Measure PV voltage and current with a multimeter; check if V_pv = V_mpp and I_pv = I_mpp.',
      remedy: 'Adjust or repair the Maximum Power Point Tracking (MPPT) algorithm in the solar charge controller.'
    }
  ],
  hardwareApplication: 'RF antenna matching networks, solar MPPT charge controllers, audio transmission lines, piezoelectric transducer drivers, and instrumentation bridge interfaces.',
  practiceQuestions: [
    {
      id: 'q-ch3-21-1',
      question: 'A DC source has an open-circuit voltage of V_th = 24.0 V and an internal resistance of R_th = 8.0 Ω. What is the maximum power that can be delivered to a variable load resistor?',
      options: [
        '72.0 Watts',
        '18.0 Watts',
        '36.0 Watts',
        '9.0 Watts'
      ],
      correctOptionIndex: 1,
      explanation: 'P_max = V_th² / (4 · R_th) = (24.0 V)² / (4 · 8.0 Ω) = 576 / 32 = 18.0 Watts.',
      hint: 'Use the formula P_max = V_th² / (4 · R_th).'
    },
    {
      id: 'q-ch3-21-2',
      question: 'What is the electrical efficiency of a circuit operating at the point of Maximum Power Transfer?',
      options: [
        '100%',
        '50%',
        '95%',
        '25%'
      ],
      correctOptionIndex: 1,
      explanation: 'Under maximum power transfer (R_L = R_th), the internal source resistance drops half the voltage and dissipates half the total power, fixing electrical efficiency at exactly 50.0%.',
      hint: 'Recall the 50% efficiency rule.'
    }
  ],
  challengeProblem: {
    statement: 'A solar photovoltaic panel has an open-circuit voltage of V_oc = 21.6 V and an internal Thévenin resistance of R_th = 3.6 Ω. (a) What load resistance R_L must an MPPT buck converter present to extract maximum solar power? (b) Calculate the maximum extractable power P_max. (c) If a 12.0 V lead-acid battery is directly connected across the solar panel without an MPPT controller, calculate the actual power delivered to the battery and the power wasted inside the solar panel. Note: for this exercise the panel is linearised around its maximum-power point; a real panel\'s I–V curve is nonlinear, and an MPPT controller tracks that moving maximum-power point — it does not present R_L = R_th to a fixed internal resistor inside the panel.',
    solutionHint: 'For (a) R_L = 3.6 Ω. (b) P_max = (21.6)² / (4 · 3.6) = 32.4 W. (c) Direct connection: I = (21.6 - 12.0) / 3.6 = 2.667 A. P_batt = 12.0 · 2.667 = 32.0 W, P_internal = (2.667)² · 3.6 = 25.6 W.',
    numericalAnswer: '(a) R_L = 3.60 Ω; (b) P_max = 32.40 W; (c) Direct battery power = 32.0 W, Internal wasted heat = 25.6 W (Total generated = 57.6 W, Efficiency = 55.6%).'
  },
  masteryCheck: {
    prompt: 'Derive the Maximum Power Transfer condition R_L = R_th using differential calculus. Explain why power utilities intentionally avoid this condition while RF engineers strictly enforce it.',
    rubricCriteria: [
      'Sets up P_L = V_th² · R_L / (R_th + R_L)².',
      'Differentiates dP_L / dR_L using quotient/product rule to get V_th² · (R_th - R_L) / (R_th + R_L)³ = 0.',
      'Concludes R_L = R_th and derives P_max = V_th² / (4·R_th).',
      'Explains that maximum power transfer has 50% efficiency (unacceptable for megawatt power grids), but is essential in RF/communications to maximize microvolt signal energy and prevent transmission reflections.'
    ]
  },
  bookReferences: [
    {
      bookId: 'fundamentals-electric-circuits',
      bookTitle: 'Fundamentals of Electric Circuits',
      author: 'Charles K. Alexander & Matthew N. O. Sadiku',
      chapter: 'Chapter 4: Circuit Theorems',
      pageNumber: 150,
      sectionTitle: '4.8 Maximum Power Transfer',
      quoteSnippet: 'Maximum power is transferred to the load when the load resistance equals the Thevenin resistance as seen from the load (R_L = R_Th).'
    }
  ],
  punjabiSummary: 'ਵੱਧ ਤੋਂ ਵੱਧ ਪਾਵਰ ਟਰਾਂਸਫਰ ਥਿਊਰਮ (Maximum Power Transfer Theorem):\n1. ਨਿਯਮ: ਕਿਸੇ ਸਰਕਟ ਵਿੱਚੋਂ ਲੋਡ (RL) ਨੂੰ ਸਭ ਤੋਂ ਵੱਧ ਪਾਵਰ ਤਾਂ ਹੀ ਮਿਲਦੀ ਹੈ ਜੇਕਰ ਲੋਡ ਦਾ ਵਿਰੋਧ ਸਰਕਟ ਦੇ ਅੰਦਰੂਨੀ ਵਿਰੋਧ (ਥੈਵਨਿਨ ਵਿਰੋਧ) ਦੇ ਬਿਲਕੁਲ ਬਰਾਬਰ ਹੋਵੇ: R_L = R_th।\n2. ਵੱਧ ਤੋਂ ਵੱਧ ਪਾਵਰ ਦਾ ਫਾਰਮੂਲਾ: P_max = V_th² / (4 · R_th)।\n3. 50% ਕੁਸ਼ਲਤਾ (Efficiency): ਪੀਕ ਪਾਵਰ ਉੱਤੇ ਅੱਧੀ ਪਾਵਰ (50%) ਸੋਰਸ ਦੇ ਅੰਦਰ ਹੀ ਗਰਮੀ ਬਣ ਕੇ ਜ਼ਾਇਆ ਹੋ ਜਾਂਦੀ ਹੈ।\n4. ਵਰਤੋਂ:\n   - RF ਐਂਟੀਨਾ ਅਤੇ ਆਡੀਓ ਵਿੱਚ ਸਿਗਨਲ ਵਧਾਉਣ ਲਈ 50 Ω ਮੈਚਿੰਗ ਜ਼ਰੂਰੀ ਹੈ।\n   - ਬਿਜਲੀ ਗਰਿੱਡ ਵਿੱਚ ਇਹ ਕਦੇ ਨਹੀਂ ਵਰਤਿਆ ਜਾਂਦਾ, ਕਿਉਂਕਿ ਉੱਥੇ 95%+ ਕੁਸ਼ਲਤਾ ਚਾਹੀਦੀ ਹੁੰਦੀ ਹੈ।'
};
