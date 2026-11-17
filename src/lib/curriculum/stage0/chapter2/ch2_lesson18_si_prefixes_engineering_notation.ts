import { CurriculumLesson } from '../../types';

export const LESSON_18_SI_PREFIXES_ENGINEERING_NOTATION: CurriculumLesson = {
  id: 'ch2-si-prefixes-engineering-notation',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'SI Prefixes and Engineering Notation: Multiples of Three and Component Markings',
  shortDescription: 'Master engineering notation and metric prefixes: pico (10⁻¹²) to tera (10¹²), powers of 3, R-K-M component codes (4k7, 2u2), and avoiding lethal magnitude errors.',
  estimatedMinutes: 24,
  learningObjectives: [
    'Convert numbers seamlessly into engineering notation where exponents are strictly multiples of three (10⁻¹², 10⁻⁹, 10⁻⁶, 10⁻³, 10⁰, 10³, 10⁶, 10⁹, 10¹²).',
    'Identify all standard electrical SI prefixes: pico (p), nano (n), micro (μ), milli (m), kilo (k), mega (M), giga (G), and tera (T).',
    'Read and decode standard schematic and surface-mount component marking conventions: R-C-L codes (e.g. 4R7 = 4.7 Ω, 2k2 = 2.2 kΩ, 1M0 = 1.0 MΩ, 104 = 100 nF).',
    'Prevent critical capitalization traps (e.g. milli "m" = 10⁻³ vs Mega "M" = 10⁶, a billion-fold difference).'
  ],
  prerequisites: ['ch2-electrical-units'],
  whyItMatters: 'In electronics, a single misplaced exponent or typo (confusing 10 mΩ with 10 MΩ) represents a factor of 1,000,000,000 (one billion) error. Reading schematics, programming SPICE simulators, and ordering Bill of Materials (BOM) parts requires total fluency in engineering notation and R-K-M component codes.',
  intuitionAnalogy: 'Think of scientific notation like a ruler marked in millimeters: you can write any number with any power of 10 (e.g. 4.7 × 10⁴). Engineering notation is like paying with standard currency denominations ($1, $1,000, $1,000,000): you ONLY group numbers by thousands (powers of 10³). Instead of saying "47 thousandths of a volt" (4.7 × 10⁻² V), an electrical engineer exclusively says "47 millivolts" (47 × 10⁻³ V). This keeps every number directly aligned with physical component bins and standard test instruments.',
  microscopicPhysics: 'Electronic quantities span over 24 orders of magnitude in everyday circuit boards: a modern CMOS gate oxide capacitor is 0.5 femtofarads (0.5 × 10⁻¹⁵ F), leakage current is 10 picoamperes (10 × 10⁻¹² A), clock frequency is 3.5 gigahertz (3.5 × 10⁹ Hz), and isolation resistance is 10 teraohms (10 × 10¹² Ω). Engineering notation provides a compact, human-readable cognitive framework that preserves precision across these vast physical scales without losing significant figures.',
  formalDefinition: 'Engineering notation is a version of scientific notation in which the exponent of ten is restricted to multiples of three (e.g., 10⁻¹², 10⁻⁹, 10⁻⁶, 10⁻³, 10⁰, 10³, 10⁶, 10⁹, 10¹²), and the mantissa is placed between 1.0 and 999.999.',
  coreTheory: 'Key Engineering Principles:\n1. The Electrical Metric Prefix Table:\n   - Tera (T): 10¹² = 1,000,000,000,000 (Teraohms isolation, Terabits bandwidth)\n   - Giga (G): 10⁹ = 1,000,000,000 (Gigahertz RF frequencies, Gigabytes memory)\n   - Mega (M): 10⁶ = 1,000,000 (Megaohms pull-up resistors, Megahertz clocks)\n   - kilo (k): 10³ = 1,000 (Kilohms circuit resistors, Kilovolts power lines)\n   - [Base Unit]: 10⁰ = 1 (Volts, Amperes, Ohms, Watts, Farads, Henries)\n   - milli (m): 10⁻³ = 0.001 (Milliamps bias current, Millivolts signal levels)\n   - micro (μ or u): 10⁻⁶ = 0.000001 (Microfarads decoupling, Microamps standby)\n   - nano (n): 10⁻⁹ = 0.000000001 (Nanofarads timing caps, Nanohenries PCB trace L)\n   - pico (p): 10⁻¹² = 0.000000000001 (Picofarads RF tuning, Picoseconds jitter)\n   - femto (f): 10⁻¹⁵ = 0.000000000000001 (Femtofarads transistor gate capacitance)\n2. The R-K-M Schematic Letter Code Convention:\n   To prevent tiny printed decimal points from vanishing or being misread on noisy photocopies/prints, engineers replace the decimal point with the metric prefix letter:\n   - 4R7 = 4.7 Ω\n   - 0R22 = 0.22 Ω\n   - 4k7 = 4.7 kΩ = 4,700 Ω\n   - 68k = 68.0 kΩ = 68,000 Ω\n   - 2M2 = 2.2 MΩ = 2,200,000 Ω\n   - 3p3 = 3.3 pF\n   - 4u7 = 4.7 μF\n   - 10n = 10.0 nF\n3. Three-Digit EIA Component Code (Capacitors & SMD Resistors):\n   First two digits = Significant figures; Third digit = Multiplier (Number of zeros in pF or Ω):\n   - Resistor "103" = 10 followed by 3 zeros = 10,000 Ω = 10 kΩ\n   - Resistor "472" = 47 followed by 2 zeros = 4,700 Ω = 4.7 kΩ\n   - Resistor "0" or "000" = 0 Ω SMD Jumper\n   - Capacitor "104" = 10 followed by 4 zeros pF = 100,000 pF = 100 nF = 0.1 μF (Standard bypass cap)\n   - Capacitor "223" = 22 followed by 3 zeros pF = 22,000 pF = 22 nF = 0.022 μF.',
  mathematicalModel: [
    {
      id: 'eq-engineering-conversion',
      name: 'Engineering Notation Representation',
      latex: 'N = M \\times 10^{3k} \\quad (1.0 \\le M < 1000, \\, k \\in \\mathbb{Z})',
      plain: 'N = M * 10^(3k)',
      variables: [
        { symbol: 'N', meaning: 'Original Physical Value', unit: 'Any SI Unit' },
        { symbol: 'M', meaning: 'Mantissa (1.000 to 999.999)', unit: 'Dimensionless' },
        { symbol: '3k', meaning: 'Exponent (Strict Multiple of 3)', unit: 'Integer' }
      ],
      workedSubstitution: 'N = 0.000047 A => Scientific: 4.7 x 10^-5 A => Engineering: 47.0 x 10^-6 A = 47.0 μA',
      result: '47.0 μA',
      calculatorFormulaId: 'engineering_notation'
    }
  ],
  derivationSteps: [
    'Take any real numerical measurement N in scientific notation: N = A × 10^b, where 1 ≤ A < 10.',
    'Divide the exponent b by 3 to find remainder: b = 3k + r, where r ∈ {0, 1, 2}.',
    'Shift the mantissa: M = A × 10^r.',
    'Write the number as N = M × 10^(3k), where 1.0 ≤ M < 1000.',
    'Replace 10^(3k) with the matching SI prefix.'
  ],
  assumptions: [
    'Base 10 arithmetic.',
    'Standard ISO 80000-1 prefix definitions.'
  ],
  workedExample: {
    problemStatement: 'Perform the following engineering conversions:\n(a) Convert 0.000000047 Farads into engineering notation with the appropriate SI prefix.\n(b) Convert 4,700,000 Ohms into engineering notation with the appropriate SI prefix.\n(c) Decode the 3-digit EIA capacitor marking "473" into pF, nF, and μF.\n(d) Calculate the circuit current I = V / R when V = 3.30 V and R = 4.70 kΩ, expressing the final answer directly in engineering notation.',
    givenValues: {
      'Capacitor Raw Value': '0.000000047 F',
      'Resistor Raw Value': '4,700,000 Ω',
      'EIA Code': '473',
      'Circuit Voltage': '3.30 V',
      'Circuit Resistance': '4.70 kΩ (4.70 x 10³ Ω)'
    },
    stepByStepSolution: [
      'Step 1: Convert 0.000000047 F: Scientific = 4.7 × 10⁻⁸ F. Shift to power of 3: 47 × 10⁻⁹ F = 47.0 nF (Nanofarads).',
      'Step 2: Convert 4,700,000 Ω: Scientific = 4.7 × 10⁶ Ω = 4.70 MΩ (Megaohms) = 4M7.',
      'Step 3: Decode EIA "473": 47 × 10³ pF = 47,000 pF = 47.0 nF = 0.047 μF.',
      'Step 4: Calculate current: I = (3.30 V) / (4.70 × 10³ Ω) = 0.000702128 A.\n  Shift to engineering notation: 702.1 × 10⁻⁶ A = 702.1 μA (Microamperes) or 0.702 mA.'
    ],
    finalAnswer: '(a) 47.0 nF; (b) 4.70 MΩ (4M7); (c) 47,000 pF = 47 nF = 0.047 μF; (d) I = 702.1 μA (0.702 mA)'
  },
  circuitDiagram: {
    title: 'EIA 3-Digit Component Code and R-K-M Notation Decoding Guide',
    circuitId: 'ch2-eia-rkm-guide',
    type: 'BLOCK',
    asciiDiagram: `  +-------------------+       +--------------------+       +-------------------+
  | RESISTOR: "4k7"   |       | SMD RESISTOR "103" |       | CERAMIC CAP "104" |
  |                   |       |                    |       |                   |
  |  4 . 7  kilo-Ohms |       |  1 0 x 10^3  Ohms  |       |  1 0 x 10^4  pF   |
  |   = 4,700 Ω       |       |   = 10,000 Ω       |       |   = 100,000 pF    |
  |                   |       |   = 10.0 kΩ        |       |   = 100 nF = 0.1uF|
  +-------------------+       +--------------------+       +-------------------+`,
    diagramExplanation: {
      whatItRepresents: 'Standard industrial component markings found on physical surface-mount parts, ceramic disc capacitors, and schematics.',
      keyParts: ['R-K-M Letter Code (Decimal Replacement)', 'SMD 3-Digit Code (1st & 2nd Sig Figs + Multiplier)', 'Capacitor Base Unit in Picofarads'],
      signalRelationships: 'For capacitors, 3-digit EIA codes are ALWAYS in picofarads (pF). For resistors, 3-digit EIA codes are ALWAYS in Ohms (Ω).',
      whatToNotice: 'Replacing the decimal point with "k", "R", or "M" eliminates ambiguity caused by speckles or faded printing on physical circuit boards.',
      commonMistake: 'Assuming a capacitor marked "104" means 104 microfarads (it actually means 100,000 pF = 100 nF = 0.1 μF).'
    }
  },
  visuals: [
    {
      id: "ch2-si-prefixes-engineering-notation-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Thousands of components, each labelled in code",
      caption: "A surface-mount feeder tape carries reels of components whose values are printed as compact codes — 103, 4R7, 104. Reading those codes fluently is a bench skill, and it rests entirely on the SI prefixes of this lesson.",
      photo: {
        src: "/photos/ch2-l18-smd-feeder.jpg",
        alt: "Thousands of components, each labelled in code",
        fileName: "Surface mount component feeder.jpg",
        credit: "Peripitus",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Surface_mount_component_feeder.jpg",
      },
    },
    {
      id: "ch2-si-prefixes-engineering-notation-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The thousand-fold ladder",
      caption: "Prefixes climb in steps of a thousand: pico, nano, micro, milli, plain, kilo, mega, giga. Engineering notation parks every value on one of these rungs, so a number is always between 1 and 999 with a prefix doing the heavy lifting.",
      diagramId: "ch2-d-prefix-ladder",
    },
    {
      id: "ch2-si-prefixes-engineering-notation-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Decoding, step by step",
      caption: "Three codes decoded slowly: 473 keeps 47 and adds three zeros; 4R7 hides its decimal point inside the letter R; 104 on a capacitor answers in picofarads and converts to 100 nF. One grammar covers nearly every marked component.",
      diagramId: "ch2-p-code-decoding",
    },
    {
      id: "ch2-si-prefixes-engineering-notation-v5",
      kind: "DIAGRAM",
      placement: "MECHANISM",
      title: "Component codes — the reference card",
      caption: "Three markings, one grammar. Letters replace the decimal point (4k7 = 4.7 kΩ); SMD resistor codes read in ohms; capacitor codes always read in picofarads. Keep this card beside the prefix ladder until decoding is automatic.",
      primary: true,
      diagramId: "ch2-d-code-reference",
    },
    {
      id: "ch2-si-prefixes-engineering-notation-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Reading values off real components",
      caption: "An array of real axial resistors, their values carried by coloured bands and printed codes. Fluency here is speed: an engineer glances and knows the value, because the prefix system leaves only one sane reading.",
      photo: {
        src: "/photos/ch2-l18-resistors.jpg",
        alt: "Reading values off real components",
        fileName: "Electronic-Axial-Lead-Resistors-Array.jpg",
        credit: "Evan-Amos",
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Electronic-Axial-Lead-Resistors-Array.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'SPICE Simulator Syntax Rules: In SPICE (LTspice, PSpice, NGspice), lowercase "m" means milli (10⁻³), and "meg" means Mega (10⁶). If you type a 1 Megaohm feedback resistor as "1M", SPICE interprets it as 1 milliohm (0.001 Ω), shorting out your amplifier feedback loop!',
    'Decoupling Capacitor Stacking: High-speed digital ICs place a 100 nF (0.1 μF) ceramic capacitor in parallel with a 10 μF tantalum capacitor to provide low impedance across both high-frequency (MHz) and low-frequency (kHz) switching transients.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Look at DMM display unit annunciation: verify whether the meter is in Ω, kΩ, or MΩ.',
      'If the DMM displays "4.700" with a "kΩ" annunciator, the true resistance is 4,700 Ω.',
      'If measuring current on the mA jack, ensure reading is recorded in mA (10⁻³ A) rather than Amperes.',
      'When measuring a 0.1 μF capacitor with an LCR meter, verify display reads "100.0 nF" or "0.100 μF".'
    ],
    expectedReading: 'Measured value displayed with correct metric prefix indicator.',
    safetyPrecautions: ['Verify DMM current lead is plugged into the correct jack (mA vs 10A) to avoid blowing internal meter fuses.']
  },
  commonMisconceptions: [
    {
      misconception: 'In circuit simulation and engineering notes, "1M" and "1m" mean the same thing.',
      scientificReality: 'Capital "M" means Mega (10⁶ = 1,000,000), while lowercase "m" means milli (10⁻³ = 0.001). In SPICE software, "M" and "m" both default to milli (10⁻³); Megaohm must be explicitly typed as "MEG" or "1000k".'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Op-amp non-inverting amplifier with designed gain of 1000 has measured gain of only 0.001 in LTspice simulation',
      probableCause: 'Feedback resistor was entered as "1M" (which SPICE reads as 1 milliohm = 0.001 Ω) instead of "1MEG" (1,000,000 Ω)',
      diagnosticCheck: 'Inspect SPICE netlist text; look for "R1 N001 N002 1M"',
      remedy: 'Change resistor value in SPICE schematic from "1M" to "1MEG"'
    }
  ],
  hardwareApplication: 'Bill of Materials (BOM) management, SMD component reel inspection, SPICE simulation netlist verification, and oscilloscope timebase/voltage scale setup.',
  practiceQuestions: [
    {
      id: 'q-ch2-18',
      question: 'A ceramic surface-mount capacitor has the standard EIA marking "224". What is its capacitance in microfarads (μF)?',
      options: [
        '0.22 μF',
        '22.4 μF',
        '2.24 μF',
        '0.022 μF'
      ],
      correctOptionIndex: 0,
      explanation: 'Code "224" = 22 followed by 4 zeros in picofarads = 220,000 pF. Converting to nF: 220,000 / 1,000 = 220 nF. Converting to μF: 220 / 1,000 = 0.22 μF.',
      hint: 'The first two digits are significant figures, the third digit is the number of zeros in picofarads.',
      punjabiExplanation: 'ਕੋਡ "224" ਦਾ ਮਤਲਬ $22 \\times 10^4\\text{ pF} = 220,000\\text{ pF} = 220\\text{ nF} = 0.22\\,\\mu\\text{F}$ ਹੁੰਦਾ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain why engineering notation uses powers of 3, decode the component values "4k7", "0R47", and capacitor code "104", and explain the dangerous trap of typing "1M" in SPICE circuit simulators.',
    rubricCriteria: [
      'Explains that engineering notation aligns numbers with standard SI metric prefixes (kilo, mega, milli, micro, nano).',
      'Decodes 4k7 = 4.7 kΩ (4700 Ω), 0R47 = 0.47 Ω, and 104 = 100,000 pF = 100 nF = 0.1 μF.',
      'Explains that SPICE is case-insensitive and interprets "1M" as 1 milliohm (10⁻³ Ω), requiring "1MEG" for 1 Megaohm.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 1: Systems of Units',
      pageNumber: 15,
      sectionTitle: '1.5 Powers of Ten and Engineering Notation'
    }
  ],
  punjabiSummary: 'ਇੰਜੀਨੀਅਰਿੰਗ ਨੋਟੇਸ਼ਨ ਵਿੱਚ 10 ਦੀਆਂ ਘਾਤਾਂ ਹਮੇਸ਼ਾ 3 ਦੇ ਗੁਣਾਂਜ ($10^{-12}, 10^{-9}, 10^{-6}, 10^{-3}, 10^3, 10^6, 10^9$) ਵਿੱਚ ਹੁੰਦੀਆਂ ਹਨ। ਕੰਪੋਨੈਂਟਾਂ ਉੱਤੇ ਦਸ਼ਮਲਵ ਦੀ ਥਾਂ ਅੱਖਰ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ (ਜਿਵੇਂ $4\\text{k}7 = 4.7\\text{ k}\\Omega$, $104 = 100\\text{ nF} = 0.1\\,\\mu\\text{F}$)। SPICE ਵਿੱਚ $1\\text{M}$ ਦਾ ਮਤਲਬ $1\\text{ milli}$ ਹੁੰਦਾ ਹੈ, ਮੈਗਾਓਹਮ ਲਈ $1\\text{MEG}$ ਲਿਖਣਾ ਲਾਜ਼ਮੀ ਹੈ।'
};
