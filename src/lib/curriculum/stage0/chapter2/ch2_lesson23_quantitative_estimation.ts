import { CurriculumLesson } from '../../types';

export const LESSON_23_QUANTITATIVE_ESTIMATION: CurriculumLesson = {
  id: 'ch2-quantitative-estimation',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Quantitative Estimation & Rules of Thumb: Mental Arithmetic for Hardware Engineers',
  shortDescription: 'Master rapid mental calculation: "1 kΩ at 5V = 5 mA", "10 kΩ at 10V = 1 mA", 1 mm PCB trace = 1 A rule, order-of-magnitude sanity checks, and battery runtime approximations.',
  estimatedMinutes: 24,
  learningObjectives: [
    'Perform instant mental Ohm’s Law calculations using the universal rule: Volts / Kilohms = Milliamps (V / kΩ = mA).',
    'Calculate mental power estimations: "5V at 20 mA = 100 mW", "12V at 100 mA = 1.2 W", "100 Ω at 5V = 250 mW".',
    'Apply practical PCB design rules of thumb: 1 mm trace width per 1.0 Ampere of current for 1-oz copper (10°C temp rise).',
    'Estimate battery runtimes mentally: Battery Life (hours) ≈ Battery Capacity (mAh) / Average Load Current (mA).',
    'Perform order-of-magnitude (Fermi) sanity checks to instantly catch decimal point errors in simulation or lab measurements.'
  ],
  prerequisites: ['ch2-si-prefixes-engineering-notation', 'ch2-quantitative-relationships'],
  whyItMatters: 'Experienced hardware engineers do not reach for a calculator to check if a pull-up resistor draws microamps or milliamps. Fluency in mental shortcuts allows you to debug circuits in real time at the test bench, catch design errors during schematic reviews, and avoid blowing up prototype hardware.',
  intuitionAnalogy: 'Think of mental estimation like currency exchange mental math: if you know $1 USD ≈ 80 INR, you can instantly estimate whether a 2,400 INR item is roughly $30 without writing long-division equations on paper. In electronics, knowing that "1 kΩ across 1V is 1 mA" gives you an instant mental conversion rate for every node on a circuit board.',
  microscopicPhysics: 'Mental shortcuts work because the decimal prefixes of SI units cancel in clean multiples of 10³: [V] / [kΩ] = 10⁰ / 10³ = 10⁻³ [A] = [mA]. Similarly, [V] × [mA] = 10⁰ × 10⁻³ = 10⁻³ [W] = [mW]. Memorizing these decimal alignment pairs bypasses scientific notation arithmetic entirely.',
  formalDefinition: 'Quantitative estimation in electronics is the application of dimensional shortcut rules, standardized order-of-magnitude anchors, and linear thermal/electrical approximations to rapidly evaluate circuit behavior without exact computer simulation.',
  coreTheory: 'The 6 Master Mental Calculation Rules of Electronics:\n\n1. The Universal Current Rule:\n   \\frac{\\text{Volts}}{\\text{kilo-Ohms}} = \\text{milli-Amperes} \\quad \\left( \\frac{\\text{V}}{\\text{k}\\Omega} = \\text{mA} \\right)\n   - 5 V across 1 kΩ = 5 mA\n   - 3.3 V across 3.3 kΩ = 1 mA\n   - 12 V across 2 kΩ = 6 mA\n   - 5 V across 10 kΩ = 0.5 mA = 500 µA\n   - 5 V across 100 kΩ = 50 µA\n   - 5 V across 1 MΩ = 5 µA\n\n2. The High-Impedance Current Rule:\n   \\frac{\\text{Volts}}{\\text{Mega-Ohms}} = \\text{micro-Amperes} \\quad \\left( \\frac{\\text{V}}{\\text{M}\\Omega} = \\mu\\text{A} \\right)\n   - 3.3 V across 1 MΩ = 3.3 µA\n   - 12 V across 4.7 MΩ ≈ 2.5 µA\n\n3. The Universal Power Rule:\n   \\text{Volts} \\times \\text{milli-Amperes} = \\text{milli-Watts} \\quad (\\text{V} \\times \\text{mA} = \\text{mW})\n   - 5 V at 20 mA = 100 mW\n   - 3.3 V at 10 mA = 33 mW\n   - 12 V at 100 mA = 1,200 mW = 1.2 Watts\n   - 24 V at 50 mA = 1.2 Watts\n\n4. The 5V Power Anchor for Standard Resistors:\n   \\text{At 5.0 V Supply: } P = \\frac{25}{R}\n   - R = 100 Ω => P = 25 / 100 = 0.25 W = 250 mW (Max rating for 1/4W resistor!)\n   - R = 220 Ω => P = 25 / 220 ≈ 114 mW (Safe for 1/8W or 1/4W)\n   - R = 470 Ω => P = 25 / 470 ≈ 53 mW\n   - R = 1 kΩ => P = 25 / 1000 = 25 mW\n\n5. The PCB Trace Current Rule (Conservative Shop Rule of Thumb — not IPC figures):\n   - For standard 1-oz copper (35 µm thickness) with a safe 10°C temperature rise:\n   \\text{Trace Width} \\approx 1.0\\text{ mm per 1.0 Ampere of DC Current}\n   - 0.25 mm (10 mil) trace ≈ 0.3 A max\n   - 0.50 mm (20 mil) trace ≈ 0.6 A max\n   - 1.0 mm (40 mil) trace ≈ 1.2 A max\n   - 2.5 mm (100 mil) trace ≈ 3.0 A max\n   - These rounded values are a deliberately conservative shop rule of thumb (roughly 1 mm per 1 A), NOT figures from any IPC standard: the IPC-2221 formula taught in Lesson 4 gives higher values for the same widths (about 0.87 A, 1.44 A, 2.38 A and 4.63 A respectively). Designing to the lower shop values errs on the safe side.\n\n6. The Battery Runtime Rule:\n   \\text{Runtime (hours)} \\approx \\frac{\\text{Battery Capacity (mAh)}}{\\text{Average Load Current (mA)}} \\times 0.85 \\quad (\\text{85\\% usable derating factor})\n   - 2000 mAh battery powering 50 mA sensor: Runtime ≈ 2000 / 50 × 0.85 = 34 hours.',
  mathematicalModel: [
    {
      id: 'eq-mental-current-rule',
      name: 'Mental Current Conversion Rule',
      latex: 'I\\,(\\text{mA}) = \\frac{V\\,(\\text{V})}{R\\,(\\text{k}\\Omega)}',
      plain: 'I_mA = V_volts / R_kOhms',
      variables: [
        { symbol: 'I', meaning: 'Current in Milliamps', unit: 'mA' },
        { symbol: 'V', meaning: 'Voltage in Volts', unit: 'V' },
        { symbol: 'R', meaning: 'Resistance in Kilohms', unit: 'kΩ' }
      ],
      workedSubstitution: 'V = 3.3 V, R = 2.2 kΩ => I = 3.3 / 2.2 = 1.50 mA',
      result: '1.50 mA',
      calculatorFormulaId: 'mental_current'
    },
    {
      id: 'eq-mental-power-rule',
      name: 'Mental Power Conversion Rule',
      latex: 'P\\,(\\text{mW}) = V\\,(\\text{V}) \\times I\\,(\\text{mA})',
      plain: 'P_mW = V_volts * I_mA',
      variables: [
        { symbol: 'P', meaning: 'Power in Milliwatts', unit: 'mW' },
        { symbol: 'V', meaning: 'Voltage in Volts', unit: 'V' },
        { symbol: 'I', meaning: 'Current in Milliamps', unit: 'mA' }
      ],
      workedSubstitution: 'V = 12.0 V, I = 40.0 mA => P = 12.0 * 40.0 = 480.0 mW (0.48 W)',
      result: '480 mW'
    }
  ],
  derivationSteps: [
    'Ohm’s Law states I = V / R.',
    'Express R in kilohms: R = R_k · 10³ Ω.',
    'Substitute: I = V / (R_k · 10³) = (V / R_k) · 10⁻³ A.',
    'Since 10⁻³ A is by definition 1 milliampere (mA), I (in mA) = V / R_k identically.',
    'Express Power P = V · I = V · (I_mA · 10⁻³ A) = (V · I_mA) · 10⁻³ W = (V · I_mA) mW.'
  ],
  assumptions: [
    'Linear DC circuits.',
    'Values expressed directly in standard engineering units (V, kΩ, mA, mW).'
  ],
  workedExample: {
    problemStatement: 'An engineer is reviewing a schematic in a design review meeting without a calculator. The schematic shows:\n- Rail 1: 3.3 V rail with a 10 kΩ pull-up resistor connected to a digital input pin.\n- Rail 2: 12.0 V rail driving a 470 Ω relay coil.\n- Rail 3: A 3.7 V, 1200 mAh Lithium-ion battery powering an IoT device with an average sleep/wake current of 6.0 mA.\nPerform instant mental calculations for:\n(a) Current drawn by the 10 kΩ pull-up resistor.\n(b) Current drawn by the relay coil and power dissipated in the relay.\n(c) Estimated battery runtime in days.',
    givenValues: {
      'Pull-Up': '3.3 V across 10 kΩ',
      'Relay': '12.0 V across 470 Ω (0.47 kΩ)',
      'Battery': '1200 mAh at 6.0 mA avg current'
    },
    stepByStepSolution: [
      'Step 1: Pull-up current: I = V / R_k = 3.3 V / 10 kΩ = 0.33 mA = 330 µA.',
      'Step 2: Relay coil current: I = 12 V / 0.47 kΩ ≈ 12 / 0.5 ≈ 24 mA (Exact: 12 / 0.47 = 25.5 mA).',
      'Step 3: Relay power: P = V * I ≈ 12 V * 25 mA = 300 mW (0.30 W).',
      'Step 4: Battery runtime: Hours ≈ (1200 mAh * 0.85) / 6.0 mA = 1020 / 6 = 170 hours.\n  Days ≈ 170 / 24 ≈ 7.1 days (~1 week of continuous operation).'
    ],
    finalAnswer: 'Pull-up current = 330 µA; Relay current ≈ 25.5 mA (Power ≈ 306 mW); Battery Runtime ≈ 7.1 days'
  },
  circuitDiagram: {
    title: 'Mental Arithmetic Unit-Cancellation Anchor Grid',
    circuitId: 'ch2-mental-arithmetic-grid',
    type: 'BLOCK',
    asciiDiagram: `  ====================== MENTAL MATH CONVERSION PAIRS ======================
  
    [ VOLTS (V) ]   /   [ KILOHMS (kΩ) ]   ===>   [ MILLIAMPS (mA) ]
       5.0 V        /        1.0 kΩ        ===>         5.0 mA
       3.3 V        /       10.0 kΩ        ===>         0.33 mA (330 µA)
  
    [ VOLTS (V) ]   x   [ MILLIAMPS (mA) ] ===>   [ MILLIWATTS (mW) ]
       5.0 V        x        20.0 mA       ===>         100 mW (0.1 W)
      12.0 V        x        50.0 mA       ===>         600 mW (0.6 W)
  
    [ 1-OZ COPPER ] :   1.0 mm TRACE WIDTH ===>   1.0 AMPERE SAFE DC CURRENT`,
    diagramExplanation: {
      whatItRepresents: 'Standard mental reference anchors used by hardware engineers during design reviews and lab bench work.',
      keyParts: ['Voltage / kΩ = mA Anchor', 'Voltage × mA = mW Anchor', 'PCB Trace Width / Current Rule'],
      signalRelationships: 'Eliminates powers of 10 during active thinking by pairing engineering units naturally.',
      whatToNotice: 'Mental arithmetic allows rapid verification of power ratings, preventing undersized resistors before layout.',
      commonMistake: 'Converting 10 kΩ to 10,000 Ω and 3.3V to 0.00033 A, which leads to frequent decimal counting errors on paper.'
    }
  },
  visuals: [
    {
      id: "ch2-quantitative-estimation-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Back-of-the-envelope, on a blackboard",
      caption: "Dense hand-worked mathematics on a blackboard — but the professional habit this lesson teaches is the opposite of dense: round hard, compute once, and know the answer's neighbourhood before touching a calculator.",
      photo: {
        src: "/photos/ch2-l23-blackboard.jpg",
        alt: "Back-of-the-envelope, on a blackboard",
        fileName: "Mathematics (cryptography) on a blackboard.jpg",
        credit: "David Malone",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Mathematics_(cryptography)_on_a_blackboard.jpg",
      },
    },
    {
      id: "ch2-quantitative-estimation-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Round the inputs first",
      caption: "Estimation begins by forgiving the numbers: 4.7 kΩ becomes about 5 kΩ, a tired 8.6 V battery becomes about 9 V. One significant figure carries the physics; the discarded digits were mostly noise for a sanity check.",
      diagramId: "ch2-d-rounding",
    },
    {
      id: "ch2-quantitative-estimation-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Round, compute, sanity-check",
      caption: "The full workflow on one example: round 4.7 kΩ to 5 kΩ, compute 12 V over 5 kΩ as about 2.4 mA, then check it against the anchor grid — between 1 and 10 mA, plausible. The exact 2.55 mA arrives later and finds its seat reserved.",
      diagramId: "ch2-p-estimation-flow",
    },
    {
      id: "ch2-quantitative-estimation-v5",
      kind: "DIAGRAM",
      placement: "MECHANISM",
      title: "The anchor grid: mental arithmetic without powers of ten",
      caption: "Pair the units so the prefixes cancel: volts divided by kilo-ohms gives milliamps directly, and volts times milliamps gives milliwatts. The worked rows in each block are the anchors — most bench estimates are one step away from one of them.",
      primary: true,
      diagramId: "ch2-d-anchor-grid",
    },
    {
      id: "ch2-quantitative-estimation-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Estimation at a real bench",
      caption: "An electronics workbench, where estimation is a reflex: glance at a supply rail and a resistor, predict the current to within a factor of two, then measure. When the meter disagrees with the estimate, one of them is lying — and it is worth knowing which.",
      photo: {
        src: "/photos/ch2-l23-workbench.jpg",
        alt: "Estimation at a real bench",
        fileName: "Electronics workbench.jpg",
        credit: "James Bastow",
        license: "CC BY-SA 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Electronics_workbench.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Quick Resistor Power Sizing: If you see a 100 Ω resistor across a 12V supply, mentally compute P = V² / R = 144 / 100 = 1.44 Watts. You immediately know that a standard 1/4W or 1/2W resistor will instantly burn out; you must specify a 2W power resistor.',
    'LED Ballast Resistor Mental Sizing: For an LED on 5V with 2V forward drop (V_R = 3V) needing 15 mA: R = V / I = 3V / 15mA = 3 / 0.015 = 200 Ω (use standard 220 Ω).'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Before placing multimeter probes, mentally estimate the expected reading (e.g. 5V across 1 kΩ should read ~5 mA).',
      'Select DMM range (DC mA range).',
      'Take measurement and compare against mental estimate.',
      'If displayed value is 50 mA (10× off) or 0.5 mA (10× off), investigate circuit wiring or resistor code immediately.'
    ],
    expectedReading: 'Measurement matches mental estimate within ±10% component tolerance.',
    safetyPrecautions: ['Mental check protects DMM from range overloads by predicting magnitude before connecting leads.']
  },
  commonMisconceptions: [
    {
      misconception: 'Mental estimation is sloppy and inaccurate compared to full computer simulations.',
      scientificReality: 'Mental estimation is the first line of defense against simulation garbage-in/garbage-out (GIGO). If a SPICE simulation shows 500 A in a 5V LED circuit due to a typing typo, mental estimation instantly flags the error.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Battery drains in 4 hours instead of calculated 7 days on prototype IoT board',
      probableCause: 'Microcontroller firmware never enters low-power sleep mode, drawing continuous 25 mA active current instead of 100 µA average sleep current',
      diagnosticCheck: 'Connect DMM in DC mA mode in series with battery; measure continuous current draw (reads 24.8 mA continuously)',
      remedy: 'Fix firmware power management timer to enable deep sleep mode between sensor transmissions'
    }
  ],
  hardwareApplication: 'Schematic review triage, rapid Bill of Materials (BOM) sanity checking, and live lab bench troubleshooting.',
  practiceQuestions: [
    {
      id: 'q-ch2-23',
      question: 'Without using a calculator, what is the current drawn when a 12.0 V rail is connected across a 4.0 kΩ resistor, and what power is dissipated?',
      options: [
        'Current = 3.0 mA; Power = 36.0 mW',
        'Current = 30.0 mA; Power = 360.0 mW',
        'Current = 0.33 mA; Power = 4.0 mW',
        'Current = 48.0 mA; Power = 576.0 mW'
      ],
      correctOptionIndex: 0,
      explanation: 'Using mental rules: I = Volts / kΩ = 12.0 V / 4.0 kΩ = 3.0 mA. Power = Volts × mA = 12.0 V × 3.0 mA = 36.0 mW (0.036 W).',
      hint: 'Divide 12 by 4 to get mA, then multiply 12 by the result to get mW.',
      punjabiExplanation: 'ਜ਼ਬਾਨੀ ਹਿਸਾਬ: ਕਰੰਟ $I = 12\\text{ V} / 4\\text{ k}\\Omega = 3.0\\text{ mA}$। ਪਾਵਰ $P = 12\\text{ V} \\times 3\\text{ mA} = 36.0\\text{ mW}$।'
    }
  ],
  masteryCheck: {
    prompt: 'State the universal V/kΩ = mA and V × mA = mW rules, and use them to mentally calculate the current and power for (a) 5V across 2.5 kΩ, and (b) 24V across 8 kΩ.',
    rubricCriteria: [
      'Explains that Volts divided by Kilohms gives Milliamps, and Volts multiplied by Milliamps gives Milliwatts.',
      'Calculates (a): I = 5 / 2.5 = 2.0 mA; P = 5 × 2.0 = 10.0 mW.',
      'Calculates (b): I = 24 / 8 = 3.0 mA; P = 24 × 3.0 = 72.0 mW.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage',
      pageNumber: 64,
      sectionTitle: '2.12 Practical Estimation Techniques for Engineers'
    }
  ],
  punjabiSummary: 'ਇੰਜੀਨੀਅਰਿੰਗ ਵਿੱਚ ਜ਼ਬਾਨੀ ਹਿਸਾਬ ਦੇ ਸੁਨਹਿਰੀ ਨਿਯਮ: $\\text{Volts} / \\text{k}\\Omega = \\text{mA}$ ਅਤੇ $\\text{Volts} \\times \\text{mA} = \\text{mW}$। ਉਦਾਹਰਨ ਵਜੋਂ $5\\text{V}$ ਉੱਤੇ $1\\text{ k}\\Omega = 5\\text{ mA}$ ਅਤੇ $25\\text{ mW}$ ਪਾਵਰ ਹੁੰਦੀ ਹੈ। PCB ਤਾਂਬੇ ਦੀ ਤਾਰ ਲਈ $1\\text{ mm}$ ਚੌੜਾਈ ਪ੍ਰਤੀ $1\\text{ A}$ ਕਰੰਟ ਦਾ ਅੰਦਾਜ਼ਾ ਲਗਾਇਆ ਜਾਂਦਾ ਹੈ।'
};
